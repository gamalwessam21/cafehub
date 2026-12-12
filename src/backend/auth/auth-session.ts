import { apiClient } from "../client/api-client";
import type {
  AdminTokenResponse,
  LoginAdminCommand,
  LoginTenantUserCommand,
  TenantTokenResponse,
} from "../contracts/swagger.types";
import { assertTenantSlug, setActiveTenantSlug } from "../tenant/tenant-context";
import { clearTokenSession, getTokenSession, setTokenSession, type AuthScope } from "./token-storage";

type SessionListener = (scope: AuthScope) => void;
const listeners = new Set<SessionListener>();

export function subscribeAuthSession(listener: SessionListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify(scope: AuthScope) {
  for (const fn of listeners) fn(scope);
}

export async function loginAdmin(command: LoginAdminCommand): Promise<AdminTokenResponse> {
  const res = await apiClient.post<AdminTokenResponse>("/api/v1/admin/auth/login", command, {
    authScope: "public",
  });
  setTokenSession("admin", {
    accessToken: res.accessToken,
    accessTokenExpiresAt: res.accessTokenExpiresAt,
    refreshToken: res.refreshToken,
    refreshTokenExpiresAt: res.refreshTokenExpiresAt,
  });
  notify("admin");
  return res;
}

export async function logoutAdmin(): Promise<void> {
  const current = getTokenSession("admin");
  try {
    if (current?.refreshToken) {
      await apiClient.post<void>(
        "/api/v1/admin/auth/logout",
        { refreshToken: current.refreshToken },
        { authScope: "admin", responseType: "void" },
      );
    }
  } finally {
    clearTokenSession("admin");
    notify("admin");
  }
}

export async function loginTenant(slug: string, command: LoginTenantUserCommand): Promise<TenantTokenResponse> {
  const validSlug = assertTenantSlug(slug);
  const res = await apiClient.post<TenantTokenResponse>("/t/{slug}/api/v1/auth/login", command, {
    tenantSlug: validSlug,
    authScope: "public",
  });
  setActiveTenantSlug(validSlug);
  setTokenSession("tenant", {
    accessToken: res.accessToken,
    accessTokenExpiresAt: res.accessTokenExpiresAt,
    refreshToken: res.refreshToken,
    refreshTokenExpiresAt: res.refreshTokenExpiresAt,
    tenantSlug: validSlug,
  });
  notify("tenant");
  return res;
}

export async function logoutTenant(slug?: string): Promise<void> {
  const current = getTokenSession("tenant");
  const targetSlug = slug ?? current?.tenantSlug;
  try {
    if (current?.refreshToken && targetSlug) {
      await apiClient.post<void>(
        "/t/{slug}/api/v1/auth/logout",
        { refreshToken: current.refreshToken },
        { tenantSlug: targetSlug, authScope: "tenant", responseType: "void" },
      );
    }
  } finally {
    clearTokenSession("tenant");
    notify("tenant");
  }
}

export function hasActiveSession(scope: AuthScope, tenantSlug?: string): boolean {
  const session = getTokenSession(scope);
  if (!session) return false;
  if (scope === "tenant" && tenantSlug && session.tenantSlug && session.tenantSlug !== tenantSlug) {
    return false;
  }
  return true;
}
