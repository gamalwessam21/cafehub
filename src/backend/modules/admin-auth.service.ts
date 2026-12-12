import { apiClient } from "../client/api-client";
import type {
  AdminTokenResponse,
  LoginAdminCommand,
  LogoutAdminCommand,
  RefreshAdminTokenCommand,
} from "../contracts/swagger.types";

/** AdminAuth: POST /api/v1/admin/auth/login */
export function postAdminAuthLogin(body: LoginAdminCommand, signal?: AbortSignal): Promise<AdminTokenResponse> {
  return apiClient.request<AdminTokenResponse>({ method: "POST", path: "/api/v1/admin/auth/login", authScope: "public", body, signal });
}

/** AdminAuth: POST /api/v1/admin/auth/refresh */
export function postAdminAuthRefresh(body: RefreshAdminTokenCommand, signal?: AbortSignal): Promise<AdminTokenResponse> {
  return apiClient.request<AdminTokenResponse>({ method: "POST", path: "/api/v1/admin/auth/refresh", authScope: "public", body, signal });
}

/** AdminAuth: POST /api/v1/admin/auth/logout */
export function postAdminAuthLogout(body: LogoutAdminCommand, signal?: AbortSignal): Promise<void> {
  return apiClient.request<void>({ method: "POST", path: "/api/v1/admin/auth/logout", authScope: "admin", body, responseType: "void", signal });
}
