import { apiClient } from "../client/api-client";
import type {
  CreateWifiPackageRequest,
  ImportWifiVouchersRequest,
  IssuedWifiStatus,
  OffsetPageOfIssuedWifiItem,
  OffsetPageOfWifiPackageListItem,
  UpdateWifiPackageRequest,
  UpdateWifiSettingsRequest,
  VoidWifiVoucherRequest,
  WifiPackageLifecycleRequest,
  WifiPackageResponse,
  WifiPackageStatus,
  WifiSettingsResponse,
  WifiVoucherImportResult,
  WifiVoucherSummary,
} from "../contracts/swagger.types";

/** TenantWifi: GET /t/{slug}/api/v1/wifi/settings */
export function getWifiSettings(slug: string, signal?: AbortSignal): Promise<WifiSettingsResponse> {
  return apiClient.request<WifiSettingsResponse>({ method: "GET", path: "/t/{slug}/api/v1/wifi/settings", tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantWifi: PUT /t/{slug}/api/v1/wifi/settings */
export function putWifiSettings(slug: string, body: UpdateWifiSettingsRequest, signal?: AbortSignal): Promise<WifiSettingsResponse> {
  return apiClient.request<WifiSettingsResponse>({ method: "PUT", path: "/t/{slug}/api/v1/wifi/settings", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantWifi: GET /t/{slug}/api/v1/wifi/issued */
export function getWifiIssued(slug: string, query?: { Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean; BranchId?: string; PackageId?: string; Status?: IssuedWifiStatus; OrderNumber?: number | string; Date?: string }, signal?: AbortSignal): Promise<OffsetPageOfIssuedWifiItem> {
  return apiClient.request<OffsetPageOfIssuedWifiItem>({ method: "GET", path: "/t/{slug}/api/v1/wifi/issued", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantWifiPackages: GET /t/{slug}/api/v1/wifi/packages */
export function getWifiPackages(slug: string, query?: { Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean; Status?: WifiPackageStatus }, signal?: AbortSignal): Promise<OffsetPageOfWifiPackageListItem> {
  return apiClient.request<OffsetPageOfWifiPackageListItem>({ method: "GET", path: "/t/{slug}/api/v1/wifi/packages", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantWifiPackages: POST /t/{slug}/api/v1/wifi/packages */
export function postWifiPackages(slug: string, body: CreateWifiPackageRequest, signal?: AbortSignal): Promise<WifiPackageResponse> {
  return apiClient.request<WifiPackageResponse>({ method: "POST", path: "/t/{slug}/api/v1/wifi/packages", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantWifiPackages: GET /t/{slug}/api/v1/wifi/packages/{packageId} */
export function getWifiPackagesByPackageId(slug: string, packageId: string, signal?: AbortSignal): Promise<WifiPackageResponse> {
  return apiClient.request<WifiPackageResponse>({ method: "GET", path: `/t/{slug}/api/v1/wifi/packages/${encodeURIComponent(String(packageId))}`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantWifiPackages: PUT /t/{slug}/api/v1/wifi/packages/{packageId} */
export function putWifiPackagesByPackageId(slug: string, packageId: string, body: UpdateWifiPackageRequest, signal?: AbortSignal): Promise<WifiPackageResponse> {
  return apiClient.request<WifiPackageResponse>({ method: "PUT", path: `/t/{slug}/api/v1/wifi/packages/${encodeURIComponent(String(packageId))}`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantWifiPackages: POST /t/{slug}/api/v1/wifi/packages/{packageId}/deactivate */
export function postWifiPackagesByPackageIdDeactivate(slug: string, packageId: string, body: WifiPackageLifecycleRequest, signal?: AbortSignal): Promise<WifiPackageResponse> {
  return apiClient.request<WifiPackageResponse>({ method: "POST", path: `/t/{slug}/api/v1/wifi/packages/${encodeURIComponent(String(packageId))}/deactivate`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantWifiPackages: POST /t/{slug}/api/v1/wifi/packages/{packageId}/reactivate */
export function postWifiPackagesByPackageIdReactivate(slug: string, packageId: string, body: WifiPackageLifecycleRequest, signal?: AbortSignal): Promise<WifiPackageResponse> {
  return apiClient.request<WifiPackageResponse>({ method: "POST", path: `/t/{slug}/api/v1/wifi/packages/${encodeURIComponent(String(packageId))}/reactivate`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantWifiVouchers: POST /t/{slug}/api/v1/wifi/packages/{packageId}/vouchers/import */
export function postWifiPackagesByPackageIdVouchersImport(slug: string, packageId: string, body: ImportWifiVouchersRequest, signal?: AbortSignal): Promise<WifiVoucherImportResult> {
  return apiClient.request<WifiVoucherImportResult>({ method: "POST", path: `/t/{slug}/api/v1/wifi/packages/${encodeURIComponent(String(packageId))}/vouchers/import`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantWifiVouchers: GET /t/{slug}/api/v1/wifi/packages/{packageId}/vouchers/summary */
export function getWifiPackagesByPackageIdVouchersSummary(slug: string, packageId: string, signal?: AbortSignal): Promise<WifiVoucherSummary> {
  return apiClient.request<WifiVoucherSummary>({ method: "GET", path: `/t/{slug}/api/v1/wifi/packages/${encodeURIComponent(String(packageId))}/vouchers/summary`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantWifiVouchers: POST /t/{slug}/api/v1/wifi/packages/{packageId}/vouchers/void */
export function postWifiPackagesByPackageIdVouchersVoid(slug: string, packageId: string, body: VoidWifiVoucherRequest, signal?: AbortSignal): Promise<void> {
  return apiClient.request<void>({ method: "POST", path: `/t/{slug}/api/v1/wifi/packages/${encodeURIComponent(String(packageId))}/vouchers/void`, tenantSlug: slug, authScope: "tenant", body, responseType: "void", signal });
}
