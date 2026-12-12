import { apiClient } from "../client/api-client";
import type {
  CreateStaffRequest,
  CreateTenantRole,
  OffsetPageOfStaffResponse,
  ReplaceStaffPermissionsRequest,
  ReplaceStaffRolesRequest,
  ResetStaffPasswordRequest,
  SetStaffStationsRequest,
  StaffResponse,
  TenantRolePreset,
  TenantRoleResponse,
  UpdateStaffRequest,
  UpdateTenantRoleRequest,
} from "../contracts/swagger.types";

/** TenantPermissions: GET /t/{slug}/api/v1/permissions */
export function getPermissions(slug: string, signal?: AbortSignal): Promise<(string)[]> {
  return apiClient.request<(string)[]>({ method: "GET", path: "/t/{slug}/api/v1/permissions", tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantPermissions: GET /t/{slug}/api/v1/role-presets */
export function getRolePresets(slug: string, signal?: AbortSignal): Promise<(TenantRolePreset)[]> {
  return apiClient.request<(TenantRolePreset)[]>({ method: "GET", path: "/t/{slug}/api/v1/role-presets", tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantRoles: GET /t/{slug}/api/v1/roles */
export function getRoles(slug: string, signal?: AbortSignal): Promise<(TenantRoleResponse)[]> {
  return apiClient.request<(TenantRoleResponse)[]>({ method: "GET", path: "/t/{slug}/api/v1/roles", tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantRoles: POST /t/{slug}/api/v1/roles */
export function postRoles(slug: string, body: CreateTenantRole, signal?: AbortSignal): Promise<TenantRoleResponse> {
  return apiClient.request<TenantRoleResponse>({ method: "POST", path: "/t/{slug}/api/v1/roles", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantRoles: GET /t/{slug}/api/v1/roles/{roleId} */
export function getRolesByRoleId(slug: string, roleId: string, signal?: AbortSignal): Promise<TenantRoleResponse> {
  return apiClient.request<TenantRoleResponse>({ method: "GET", path: `/t/{slug}/api/v1/roles/${encodeURIComponent(String(roleId))}`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantRoles: PUT /t/{slug}/api/v1/roles/{roleId} */
export function putRolesByRoleId(slug: string, roleId: string, body: UpdateTenantRoleRequest, signal?: AbortSignal): Promise<TenantRoleResponse> {
  return apiClient.request<TenantRoleResponse>({ method: "PUT", path: `/t/{slug}/api/v1/roles/${encodeURIComponent(String(roleId))}`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantRoles: DELETE /t/{slug}/api/v1/roles/{roleId} */
export function deleteRolesByRoleId(slug: string, roleId: string, signal?: AbortSignal): Promise<void> {
  return apiClient.request<void>({ method: "DELETE", path: `/t/{slug}/api/v1/roles/${encodeURIComponent(String(roleId))}`, tenantSlug: slug, authScope: "tenant", responseType: "void", signal });
}

/** TenantStaff: GET /t/{slug}/api/v1/staff */
export function getStaff(slug: string, query?: { Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean; BranchId?: string; IsActive?: boolean }, signal?: AbortSignal): Promise<OffsetPageOfStaffResponse> {
  return apiClient.request<OffsetPageOfStaffResponse>({ method: "GET", path: "/t/{slug}/api/v1/staff", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantStaff: POST /t/{slug}/api/v1/staff */
export function postStaff(slug: string, body: CreateStaffRequest, signal?: AbortSignal): Promise<StaffResponse> {
  return apiClient.request<StaffResponse>({ method: "POST", path: "/t/{slug}/api/v1/staff", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantStaff: GET /t/{slug}/api/v1/staff/{staffId} */
export function getStaffByStaffId(slug: string, staffId: string, signal?: AbortSignal): Promise<StaffResponse> {
  return apiClient.request<StaffResponse>({ method: "GET", path: `/t/{slug}/api/v1/staff/${encodeURIComponent(String(staffId))}`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantStaff: PUT /t/{slug}/api/v1/staff/{staffId} */
export function putStaffByStaffId(slug: string, staffId: string, body: UpdateStaffRequest, signal?: AbortSignal): Promise<StaffResponse> {
  return apiClient.request<StaffResponse>({ method: "PUT", path: `/t/{slug}/api/v1/staff/${encodeURIComponent(String(staffId))}`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantStaff: POST /t/{slug}/api/v1/staff/{staffId}/deactivate */
export function postStaffByStaffIdDeactivate(slug: string, staffId: string, signal?: AbortSignal): Promise<void> {
  return apiClient.request<void>({ method: "POST", path: `/t/{slug}/api/v1/staff/${encodeURIComponent(String(staffId))}/deactivate`, tenantSlug: slug, authScope: "tenant", responseType: "void", signal });
}

/** TenantStaff: POST /t/{slug}/api/v1/staff/{staffId}/reactivate */
export function postStaffByStaffIdReactivate(slug: string, staffId: string, signal?: AbortSignal): Promise<void> {
  return apiClient.request<void>({ method: "POST", path: `/t/{slug}/api/v1/staff/${encodeURIComponent(String(staffId))}/reactivate`, tenantSlug: slug, authScope: "tenant", responseType: "void", signal });
}

/** TenantStaff: POST /t/{slug}/api/v1/staff/{staffId}/reset-password */
export function postStaffByStaffIdResetPassword(slug: string, staffId: string, body: ResetStaffPasswordRequest, signal?: AbortSignal): Promise<void> {
  return apiClient.request<void>({ method: "POST", path: `/t/{slug}/api/v1/staff/${encodeURIComponent(String(staffId))}/reset-password`, tenantSlug: slug, authScope: "tenant", body, responseType: "void", signal });
}

/** TenantStaff: PUT /t/{slug}/api/v1/staff/{staffId}/roles */
export function putStaffByStaffIdRoles(slug: string, staffId: string, body: ReplaceStaffRolesRequest, signal?: AbortSignal): Promise<void> {
  return apiClient.request<void>({ method: "PUT", path: `/t/{slug}/api/v1/staff/${encodeURIComponent(String(staffId))}/roles`, tenantSlug: slug, authScope: "tenant", body, responseType: "void", signal });
}

/** TenantStaff: PUT /t/{slug}/api/v1/staff/{staffId}/permissions */
export function putStaffByStaffIdPermissions(slug: string, staffId: string, body: ReplaceStaffPermissionsRequest, signal?: AbortSignal): Promise<void> {
  return apiClient.request<void>({ method: "PUT", path: `/t/{slug}/api/v1/staff/${encodeURIComponent(String(staffId))}/permissions`, tenantSlug: slug, authScope: "tenant", body, responseType: "void", signal });
}

/** TenantStaff: GET /t/{slug}/api/v1/staff/{staffId}/effective-permissions */
export function getStaffByStaffIdEffectivePermissions(slug: string, staffId: string, signal?: AbortSignal): Promise<(string)[]> {
  return apiClient.request<(string)[]>({ method: "GET", path: `/t/{slug}/api/v1/staff/${encodeURIComponent(String(staffId))}/effective-permissions`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantStaff: PUT /t/{slug}/api/v1/staff/{staffId}/stations */
export function putStaffByStaffIdStations(slug: string, staffId: string, body: SetStaffStationsRequest, signal?: AbortSignal): Promise<void> {
  return apiClient.request<void>({ method: "PUT", path: `/t/{slug}/api/v1/staff/${encodeURIComponent(String(staffId))}/stations`, tenantSlug: slug, authScope: "tenant", body, responseType: "void", signal });
}
