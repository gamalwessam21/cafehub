import { apiClient } from "../client/api-client";
import type {
  ChangePasswordRequest,
  LoginTenantUserCommand,
  LogoutTenantUserCommand,
  RefreshTenantTokenCommand,
  TenantMeResponse,
  TenantTokenResponse,
} from "../contracts/swagger.types";

/** TenantAuth: POST /t/{slug}/api/v1/auth/login */
export function postAuthLogin(slug: string, body: LoginTenantUserCommand, signal?: AbortSignal): Promise<TenantTokenResponse> {
  return apiClient.request<TenantTokenResponse>({ method: "POST", path: "/t/{slug}/api/v1/auth/login", tenantSlug: slug, authScope: "public", body, signal });
}

/** TenantAuth: POST /t/{slug}/api/v1/auth/refresh */
export function postAuthRefresh(slug: string, body: RefreshTenantTokenCommand, signal?: AbortSignal): Promise<TenantTokenResponse> {
  return apiClient.request<TenantTokenResponse>({ method: "POST", path: "/t/{slug}/api/v1/auth/refresh", tenantSlug: slug, authScope: "public", body, signal });
}

/** TenantAuth: POST /t/{slug}/api/v1/auth/logout */
export function postAuthLogout(slug: string, body: LogoutTenantUserCommand, signal?: AbortSignal): Promise<void> {
  return apiClient.request<void>({ method: "POST", path: "/t/{slug}/api/v1/auth/logout", tenantSlug: slug, authScope: "tenant", body, responseType: "void", signal });
}

/** TenantMe: GET /t/{slug}/api/v1/me */
export function getMe(slug: string, signal?: AbortSignal): Promise<TenantMeResponse> {
  return apiClient.request<TenantMeResponse>({ method: "GET", path: "/t/{slug}/api/v1/me", tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantMe: POST /t/{slug}/api/v1/me/password */
export function postMePassword(slug: string, body: ChangePasswordRequest, signal?: AbortSignal): Promise<void> {
  return apiClient.request<void>({ method: "POST", path: "/t/{slug}/api/v1/me/password", tenantSlug: slug, authScope: "tenant", body, responseType: "void", signal });
}
