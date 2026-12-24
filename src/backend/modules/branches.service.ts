import { apiClient, resolveIdempotencyKey } from "../client/api-client";
import type {
  BranchLifecycleRequest,
  BranchLifecycleStatus,
  BranchProductAvailabilityResponse,
  BranchResponse,
  CreateBranchRequest,
  OffsetPageOfBranchProductAvailabilityItem,
  OffsetPageOfBranchResponse,
  RecordStockMovementRequest,
  SetBranchProductAvailabilityRequest,
  SetBranchWifiNetworkRequest,
  SortDirection,
  StockMovementResponse,
  UpdateBranchRequest,
  WifiQrLinkResponse,
} from "../contracts/swagger.types";

/** TenantBranches: GET /t/{slug}/api/v1/branches */
export function getBranches(slug: string, query?: { Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean; Sort?: string; SortDirection?: SortDirection; Status?: BranchLifecycleStatus }, signal?: AbortSignal): Promise<OffsetPageOfBranchResponse> {
  return apiClient.request<OffsetPageOfBranchResponse>({ method: "GET", path: "/t/{slug}/api/v1/branches", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantBranches: POST /t/{slug}/api/v1/branches */
export function postBranches(slug: string, body: CreateBranchRequest, signal?: AbortSignal): Promise<BranchResponse> {
  return apiClient.request<BranchResponse>({ method: "POST", path: "/t/{slug}/api/v1/branches", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantBranches: GET /t/{slug}/api/v1/branches/{branchId} */
export function getBranchesByBranchId(slug: string, branchId: string, signal?: AbortSignal): Promise<BranchResponse> {
  return apiClient.request<BranchResponse>({ method: "GET", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantBranches: PUT /t/{slug}/api/v1/branches/{branchId} */
export function putBranchesByBranchId(slug: string, branchId: string, body: UpdateBranchRequest, signal?: AbortSignal): Promise<BranchResponse> {
  return apiClient.request<BranchResponse>({ method: "PUT", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantBranches: POST /t/{slug}/api/v1/branches/{branchId}/suspend */
export function postBranchesByBranchIdSuspend(slug: string, branchId: string, body: BranchLifecycleRequest, signal?: AbortSignal): Promise<BranchResponse> {
  return apiClient.request<BranchResponse>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/suspend`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantBranches: POST /t/{slug}/api/v1/branches/{branchId}/reactivate */
export function postBranchesByBranchIdReactivate(slug: string, branchId: string, body: BranchLifecycleRequest, signal?: AbortSignal): Promise<BranchResponse> {
  return apiClient.request<BranchResponse>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/reactivate`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantBranches: POST /t/{slug}/api/v1/branches/{branchId}/retire */
export function postBranchesByBranchIdRetire(slug: string, branchId: string, body: BranchLifecycleRequest, signal?: AbortSignal): Promise<BranchResponse> {
  return apiClient.request<BranchResponse>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/retire`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantBranchInventory: POST /t/{slug}/api/v1/branches/{branchId}/inventory/movements */
export function postBranchesByBranchIdInventoryMovements(slug: string, branchId: string, body: RecordStockMovementRequest, signal?: AbortSignal, idempotencyKey?: string): Promise<(StockMovementResponse)[]> {
  return apiClient.request<(StockMovementResponse)[]>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/inventory/movements`, tenantSlug: slug, authScope: "tenant", headers: { "Idempotency-Key": resolveIdempotencyKey(idempotencyKey) }, body, signal });
}

/** TenantBranchProductAvailability: PUT /t/{slug}/api/v1/branches/{branchId}/menu/availability/products/{productId} */
export function putBranchesByBranchIdMenuAvailabilityProductsByProductId(slug: string, branchId: string, productId: string, body: SetBranchProductAvailabilityRequest, signal?: AbortSignal): Promise<BranchProductAvailabilityResponse> {
  return apiClient.request<BranchProductAvailabilityResponse>({ method: "PUT", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/menu/availability/products/${encodeURIComponent(String(productId))}`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantBranchProductAvailability: GET /t/{slug}/api/v1/branches/{branchId}/menu/availability/products */
export function getBranchesByBranchIdMenuAvailabilityProducts(slug: string, branchId: string, query?: { BranchId?: string; Available?: boolean; CategoryId?: string; Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean }, signal?: AbortSignal): Promise<OffsetPageOfBranchProductAvailabilityItem> {
  return apiClient.request<OffsetPageOfBranchProductAvailabilityItem>({ method: "GET", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/menu/availability/products`, tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantBranchWifi: GET /t/{slug}/api/v1/branches/{branchId}/wifi/qr */
export function getBranchesByBranchIdWifiQr(slug: string, branchId: string, signal?: AbortSignal): Promise<WifiQrLinkResponse> {
  return apiClient.request<WifiQrLinkResponse>({ method: "GET", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/wifi/qr`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantBranchWifi: POST /t/{slug}/api/v1/branches/{branchId}/wifi/qr/regenerate */
export function postBranchesByBranchIdWifiQrRegenerate(slug: string, branchId: string, signal?: AbortSignal): Promise<WifiQrLinkResponse> {
  return apiClient.request<WifiQrLinkResponse>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/wifi/qr/regenerate`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantBranchWifi: PUT /t/{slug}/api/v1/branches/{branchId}/wifi/network */
export function putBranchesByBranchIdWifiNetwork(slug: string, branchId: string, body: SetBranchWifiNetworkRequest, signal?: AbortSignal): Promise<void> {
  return apiClient.request<void>({ method: "PUT", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/wifi/network`, tenantSlug: slug, authScope: "tenant", body, responseType: "void", signal });
}
