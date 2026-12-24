import { backendEnv } from "../config/environment";
import { ApiError, parseErrorResponse } from "../errors/api-error";
import {
  clearTokenSession,
  getTokenSession,
  isAccessTokenExpired,
  isRefreshTokenExpired,
  setTokenSession,
  type AuthScope,
  type StoredTokenSession,
} from "../auth/token-storage";
import { assertTenantSlug, buildTenantPath } from "../tenant/tenant-context";
import type { AdminTokenResponse, TenantTokenResponse } from "../contracts/swagger.types";

export type RequestAuthScope = AuthScope | "public";
export type ResponseType = "json" | "blob" | "text" | "void";

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  /** Required when path uses `/t/{slug}/...` or `authScope === "tenant"`. */
  tenantSlug?: string;
  authScope?: RequestAuthScope;
  query?: Record<string, string | number | boolean | null | undefined | (string | number | boolean)[]>;
  body?: unknown;
  headers?: Record<string, string>;
  responseType?: ResponseType;
  signal?: AbortSignal;
  timeoutMs?: number;
  /** Internal flag to prevent infinite retry loops after 401 refresh. */
  _retried?: boolean;
}

const refreshLocks: Partial<Record<AuthScope, Promise<StoredTokenSession | null>>> = {};

export function resolveIdempotencyKey(explicit?: string): string {
  if (explicit && explicit.trim().length > 0) return explicit.trim();
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function buildQueryString(
  query?: ApiRequestOptions["query"],
): string {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined || v === null || v === "") continue;
    if (Array.isArray(v)) {
      for (const item of v) {
        if (item !== undefined && item !== null) params.append(k, String(item));
      }
    } else {
      params.append(k, String(v));
    }
  }
  const str = params.toString();
  return str ? `?${str}` : "";
}

export function resolveRequestUrl(path: string, tenantSlug?: string, query?: ApiRequestOptions["query"]): string {
  const base = backendEnv.apiBaseUrl;
  const resolvedPath = path.includes("{slug}")
    ? buildTenantPath(path, assertTenantSlug(tenantSlug))
    : path;
  const normalizedPath = resolvedPath.startsWith("/") ? resolvedPath : `/${resolvedPath}`;
  return `${base}${normalizedPath}${buildQueryString(query)}`;
}

async function performRefresh(scope: AuthScope, tenantSlug?: string): Promise<StoredTokenSession | null> {
  const existingLock = refreshLocks[scope];
  if (existingLock) return existingLock;

  const task = (async (): Promise<StoredTokenSession | null> => {
    const current = getTokenSession(scope);
    if (!current || isRefreshTokenExpired(current)) {
      clearTokenSession(scope);
      return null;
    }

    const effectiveSlug = scope === "tenant" ? (tenantSlug ?? current.tenantSlug) : undefined;
    if (scope === "tenant" && !effectiveSlug) {
      clearTokenSession("tenant");
      return null;
    }

    const refreshUrl =
      scope === "admin"
        ? resolveRequestUrl("/api/v1/admin/auth/refresh")
        : resolveRequestUrl("/t/{slug}/api/v1/auth/refresh", effectiveSlug);

    try {
      const res = await fetch(refreshUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ refreshToken: current.refreshToken }),
      });
      if (!res.ok) {
        clearTokenSession(scope);
        return null;
      }
      const data = (await res.json()) as AdminTokenResponse | TenantTokenResponse;
      const next: StoredTokenSession = {
        accessToken: data.accessToken,
        accessTokenExpiresAt: data.accessTokenExpiresAt,
        refreshToken: data.refreshToken,
        refreshTokenExpiresAt: data.refreshTokenExpiresAt,
        tenantSlug: effectiveSlug,
      };
      setTokenSession(scope, next);
      return next;
    } catch {
      return null;
    }
  })();

  refreshLocks[scope] = task;
  try {
    return await task;
  } finally {
    delete refreshLocks[scope];
  }
}

async function getValidAccessToken(scope: RequestAuthScope, tenantSlug?: string): Promise<string | null> {
  if (scope === "public") return null;
  const session = getTokenSession(scope);
  if (!session) return null;
  if (scope === "tenant" && tenantSlug && session.tenantSlug && session.tenantSlug !== tenantSlug) {
    return null;
  }
  if (isAccessTokenExpired(session)) {
    const refreshed = await performRefresh(scope, tenantSlug);
    return refreshed?.accessToken ?? null;
  }
  return session.accessToken;
}

export async function apiRequest<T = unknown>(options: ApiRequestOptions): Promise<T> {
  const {
    method = "GET",
    path,
    tenantSlug,
    authScope = path.startsWith("/t/") ? "tenant" : path.startsWith("/api/v1/admin") ? "admin" : "public",
    query,
    body,
    headers: customHeaders,
    responseType = "json",
    signal,
    timeoutMs = backendEnv.timeoutMs,
    _retried = false,
  } = options;

  const url = resolveRequestUrl(path, tenantSlug, query);
  const headers = new Headers(customHeaders);
  if (!headers.has("Accept")) {
    headers.set("Accept", responseType === "blob" ? "*/*" : "application/json");
  }

  const token = await getValidAccessToken(authScope, tenantSlug);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let fetchBody: BodyInit | undefined;
  if (body !== undefined && body !== null) {
    if (typeof FormData !== "undefined" && body instanceof FormData) {
      // Never force Content-Type for FormData; browser/runtime sets the multipart boundary.
      headers.delete("Content-Type");
      fetchBody = body;
    } else if (typeof Blob !== "undefined" && body instanceof Blob) {
      fetchBody = body;
    } else if (typeof body === "string") {
      if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
      fetchBody = body;
    } else {
      if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
      fetchBody = JSON.stringify(body);
    }
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(new DOMException("Request timed out", "TimeoutError")), timeoutMs);
  const onAbort = () => controller.abort(signal?.reason);
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      throw new ApiError({ code: "ABORTED", message: "Request was cancelled." });
    }
    signal.addEventListener("abort", onAbort, { once: true });
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: fetchBody,
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "TimeoutError") {
      throw new ApiError({ code: "TIMEOUT", message: "The request timed out." });
    }
    if ((err instanceof DOMException && err.name === "AbortError") || controller.signal.aborted) {
      const reason = controller.signal.reason;
      if (reason instanceof DOMException && reason.name === "TimeoutError") {
        throw new ApiError({ code: "TIMEOUT", message: "The request timed out." });
      }
      throw new ApiError({ code: "ABORTED", message: "Request was cancelled." });
    }
    throw new ApiError({ code: "NETWORK_ERROR", message: "Network request failed." });
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener("abort", onAbort);
  }

  if (response.status === 401 && authScope !== "public" && !_retried) {
    const refreshed = await performRefresh(authScope, tenantSlug);
    if (refreshed) {
      return apiRequest<T>({ ...options, _retried: true });
    }
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  if (responseType === "void" || response.status === 204 || response.status === 205) {
    return undefined as T;
  }
  if (responseType === "blob") {
    return (await response.blob()) as T;
  }
  if (responseType === "text") {
    return (await response.text()) as T;
  }

  const text = await response.text();
  if (!text) return undefined as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new ApiError({
      status: response.status,
      code: "UNEXPECTED_RESPONSE",
      message: "Server returned malformed JSON.",
    });
  }
}

export const apiClient = {
  request: apiRequest,
  get: <T>(path: string, opts?: Omit<ApiRequestOptions, "method" | "path">) =>
    apiRequest<T>({ ...opts, method: "GET", path }),
  post: <T>(path: string, body?: unknown, opts?: Omit<ApiRequestOptions, "method" | "path" | "body">) =>
    apiRequest<T>({ ...opts, method: "POST", path, body }),
  put: <T>(path: string, body?: unknown, opts?: Omit<ApiRequestOptions, "method" | "path" | "body">) =>
    apiRequest<T>({ ...opts, method: "PUT", path, body }),
  patch: <T>(path: string, body?: unknown, opts?: Omit<ApiRequestOptions, "method" | "path" | "body">) =>
    apiRequest<T>({ ...opts, method: "PATCH", path, body }),
  delete: <T>(path: string, opts?: Omit<ApiRequestOptions, "method" | "path">) =>
    apiRequest<T>({ ...opts, method: "DELETE", path }),
};
