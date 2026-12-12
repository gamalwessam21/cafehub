import { apiClient } from "../client/api-client";
import type {
  AttendanceDeviceCodeResponse,
  AttendanceDeviceCreatedResponse,
  AttendanceDeviceEventsRequest,
  AttendanceDeviceEventsResponse,
  AttendanceDeviceReprocessResponse,
  AttendanceDeviceResponse,
  AttendanceDeviceScopeRequest,
  AttendanceQrSessionResponse,
  AttendanceScanRequest,
  AttendanceScanResponse,
  AttendanceSettingsResponse,
  AttendanceUnmatchedEventResponse,
  CreateAttendanceDeviceRequest,
  MapAttendanceDeviceCodeRequest,
  OffsetPageOfAttendanceHistoryItem,
  UpdateAttendanceSettingsRequest,
} from "../contracts/swagger.types";

/** TenantAttendanceConnector: POST /t/{slug}/api/v1/connector/attendance/events */
export function postConnectorAttendanceEvents(slug: string, body: AttendanceDeviceEventsRequest, signal?: AbortSignal): Promise<AttendanceDeviceEventsResponse> {
  return apiClient.request<AttendanceDeviceEventsResponse>({ method: "POST", path: "/t/{slug}/api/v1/connector/attendance/events", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantAttendance: GET /t/{slug}/api/v1/attendance/settings */
export function getAttendanceSettings(slug: string, signal?: AbortSignal): Promise<AttendanceSettingsResponse> {
  return apiClient.request<AttendanceSettingsResponse>({ method: "GET", path: "/t/{slug}/api/v1/attendance/settings", tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantAttendance: PUT /t/{slug}/api/v1/attendance/settings */
export function putAttendanceSettings(slug: string, body: UpdateAttendanceSettingsRequest, signal?: AbortSignal): Promise<AttendanceSettingsResponse> {
  return apiClient.request<AttendanceSettingsResponse>({ method: "PUT", path: "/t/{slug}/api/v1/attendance/settings", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantAttendance: POST /t/{slug}/api/v1/attendance/branches/{branchId}/qr */
export function postAttendanceBranchesByBranchIdQr(slug: string, branchId: string, signal?: AbortSignal): Promise<AttendanceQrSessionResponse> {
  return apiClient.request<AttendanceQrSessionResponse>({ method: "POST", path: `/t/{slug}/api/v1/attendance/branches/${encodeURIComponent(String(branchId))}/qr`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantAttendance: POST /t/{slug}/api/v1/attendance/scan */
export function postAttendanceScan(slug: string, body: AttendanceScanRequest, signal?: AbortSignal): Promise<AttendanceScanResponse> {
  return apiClient.request<AttendanceScanResponse>({ method: "POST", path: "/t/{slug}/api/v1/attendance/scan", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantAttendance: GET /t/{slug}/api/v1/attendance */
export function getAttendance(slug: string, query?: { Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean; BranchId?: string; StaffId?: string; From?: string; To?: string }, signal?: AbortSignal): Promise<OffsetPageOfAttendanceHistoryItem> {
  return apiClient.request<OffsetPageOfAttendanceHistoryItem>({ method: "GET", path: "/t/{slug}/api/v1/attendance", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantAttendance: GET /t/{slug}/api/v1/attendance/unmatched */
export function getAttendanceUnmatched(slug: string, query?: { branchId?: string }, signal?: AbortSignal): Promise<(AttendanceUnmatchedEventResponse)[]> {
  return apiClient.request<(AttendanceUnmatchedEventResponse)[]>({ method: "GET", path: "/t/{slug}/api/v1/attendance/unmatched", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantAttendance: POST /t/{slug}/api/v1/attendance/unmatched/reprocess */
export function postAttendanceUnmatchedReprocess(slug: string, body: AttendanceDeviceScopeRequest, signal?: AbortSignal): Promise<AttendanceDeviceReprocessResponse> {
  return apiClient.request<AttendanceDeviceReprocessResponse>({ method: "POST", path: "/t/{slug}/api/v1/attendance/unmatched/reprocess", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantAttendanceDevices: GET /t/{slug}/api/v1/attendance/devices */
export function getAttendanceDevices(slug: string, query?: { branchId?: string }, signal?: AbortSignal): Promise<(AttendanceDeviceResponse)[]> {
  return apiClient.request<(AttendanceDeviceResponse)[]>({ method: "GET", path: "/t/{slug}/api/v1/attendance/devices", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantAttendanceDevices: POST /t/{slug}/api/v1/attendance/devices */
export function postAttendanceDevices(slug: string, body: CreateAttendanceDeviceRequest, signal?: AbortSignal): Promise<AttendanceDeviceCreatedResponse> {
  return apiClient.request<AttendanceDeviceCreatedResponse>({ method: "POST", path: "/t/{slug}/api/v1/attendance/devices", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantAttendanceDevices: POST /t/{slug}/api/v1/attendance/devices/{deviceId}/revoke */
export function postAttendanceDevicesByDeviceIdRevoke(slug: string, deviceId: string, body: AttendanceDeviceScopeRequest, signal?: AbortSignal): Promise<AttendanceDeviceResponse> {
  return apiClient.request<AttendanceDeviceResponse>({ method: "POST", path: `/t/{slug}/api/v1/attendance/devices/${encodeURIComponent(String(deviceId))}/revoke`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantAttendanceDevices: PUT /t/{slug}/api/v1/attendance/devices/codes */
export function putAttendanceDevicesCodes(slug: string, body: MapAttendanceDeviceCodeRequest, signal?: AbortSignal): Promise<AttendanceDeviceCodeResponse> {
  return apiClient.request<AttendanceDeviceCodeResponse>({ method: "PUT", path: "/t/{slug}/api/v1/attendance/devices/codes", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantAttendanceDevices: DELETE /t/{slug}/api/v1/attendance/devices/codes/{staffId} */
export function deleteAttendanceDevicesCodesByStaffId(slug: string, staffId: string, query?: { branchId?: string }, signal?: AbortSignal): Promise<void> {
  return apiClient.request<void>({ method: "DELETE", path: `/t/{slug}/api/v1/attendance/devices/codes/${encodeURIComponent(String(staffId))}`, tenantSlug: slug, authScope: "tenant", query, responseType: "void", signal });
}
