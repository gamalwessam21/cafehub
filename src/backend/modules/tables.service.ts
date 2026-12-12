import { apiClient } from "../client/api-client";
import type {
  AddTableRequest,
  AddTablesBulkRequest,
  BranchLifecycleRequest,
  BranchTableStatus,
  OffsetPageOfTableResponse,
  TableBulkResult,
  TableQrLinkResponse,
  TableResponse,
  UpdateTableRequest,
} from "../contracts/swagger.types";

/** TenantTables: GET /t/{slug}/api/v1/branches/{branchId}/tables */
export function getBranchesByBranchIdTables(slug: string, branchId: string, query?: { BranchId?: string; Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean; Status?: BranchTableStatus; FromNumber?: number | string; ToNumber?: number | string }, signal?: AbortSignal): Promise<OffsetPageOfTableResponse> {
  return apiClient.request<OffsetPageOfTableResponse>({ method: "GET", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/tables`, tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantTables: POST /t/{slug}/api/v1/branches/{branchId}/tables */
export function postBranchesByBranchIdTables(slug: string, branchId: string, body: AddTableRequest, signal?: AbortSignal): Promise<TableResponse> {
  return apiClient.request<TableResponse>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/tables`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantTables: POST /t/{slug}/api/v1/branches/{branchId}/tables/bulk-add */
export function postBranchesByBranchIdTablesBulkAdd(slug: string, branchId: string, body: AddTablesBulkRequest, signal?: AbortSignal): Promise<TableBulkResult> {
  return apiClient.request<TableBulkResult>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/tables/bulk-add`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantTables: POST /t/{slug}/api/v1/branches/{branchId}/tables/bulk-deactivate-highest */
export function postBranchesByBranchIdTablesBulkDeactivateHighest(slug: string, branchId: string, body: AddTablesBulkRequest, signal?: AbortSignal): Promise<TableBulkResult> {
  return apiClient.request<TableBulkResult>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/tables/bulk-deactivate-highest`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantTables: GET /t/{slug}/api/v1/branches/{branchId}/tables/{tableId} */
export function getBranchesByBranchIdTablesByTableId(slug: string, branchId: string, tableId: string, signal?: AbortSignal): Promise<TableResponse> {
  return apiClient.request<TableResponse>({ method: "GET", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/tables/${encodeURIComponent(String(tableId))}`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantTables: PUT /t/{slug}/api/v1/branches/{branchId}/tables/{tableId} */
export function putBranchesByBranchIdTablesByTableId(slug: string, branchId: string, tableId: string, body: UpdateTableRequest, signal?: AbortSignal): Promise<TableResponse> {
  return apiClient.request<TableResponse>({ method: "PUT", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/tables/${encodeURIComponent(String(tableId))}`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantTables: POST /t/{slug}/api/v1/branches/{branchId}/tables/{tableId}/deactivate */
export function postBranchesByBranchIdTablesByTableIdDeactivate(slug: string, branchId: string, tableId: string, body: BranchLifecycleRequest, signal?: AbortSignal): Promise<TableResponse> {
  return apiClient.request<TableResponse>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/tables/${encodeURIComponent(String(tableId))}/deactivate`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantTables: POST /t/{slug}/api/v1/branches/{branchId}/tables/{tableId}/reactivate */
export function postBranchesByBranchIdTablesByTableIdReactivate(slug: string, branchId: string, tableId: string, body: BranchLifecycleRequest, signal?: AbortSignal): Promise<TableResponse> {
  return apiClient.request<TableResponse>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/tables/${encodeURIComponent(String(tableId))}/reactivate`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantTables: GET /t/{slug}/api/v1/branches/{branchId}/tables/{tableId}/qr */
export function getBranchesByBranchIdTablesByTableIdQr(slug: string, branchId: string, tableId: string, signal?: AbortSignal): Promise<TableQrLinkResponse> {
  return apiClient.request<TableQrLinkResponse>({ method: "GET", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/tables/${encodeURIComponent(String(tableId))}/qr`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantTables: GET /t/{slug}/api/v1/branches/{branchId}/tables/qr-sheet */
export function getBranchesByBranchIdTablesQrSheet(slug: string, branchId: string, signal?: AbortSignal): Promise<(TableQrLinkResponse)[]> {
  return apiClient.request<(TableQrLinkResponse)[]>({ method: "GET", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/tables/qr-sheet`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantTables: POST /t/{slug}/api/v1/branches/{branchId}/tables/{tableId}/qr/regenerate */
export function postBranchesByBranchIdTablesByTableIdQrRegenerate(slug: string, branchId: string, tableId: string, body: BranchLifecycleRequest, signal?: AbortSignal): Promise<TableQrLinkResponse> {
  return apiClient.request<TableQrLinkResponse>({ method: "POST", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/tables/${encodeURIComponent(String(tableId))}/qr/regenerate`, tenantSlug: slug, authScope: "tenant", body, signal });
}
