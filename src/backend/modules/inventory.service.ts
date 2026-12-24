import { apiClient, resolveIdempotencyKey } from "../client/api-client";
import type {
  CreateInventoryItemRequest,
  InventoryAlertKind,
  InventoryAlertState,
  InventoryBatchResponse,
  InventoryItemLifecycleRequest,
  InventoryItemResponse,
  InventoryItemStatus,
  OffsetPageOfInventoryAlertResponse,
  OffsetPageOfInventoryBatchResponse,
  OffsetPageOfInventoryItemResponse,
  OffsetPageOfStockLevelResponse,
  OffsetPageOfStockMovementResponse,
  ReceiveStockRequest,
  StockMovementType,
  UpdateInventoryItemRequest,
} from "../contracts/swagger.types";

/** TenantInventory: GET /t/{slug}/api/v1/inventory */
export function getInventory(slug: string, query?: { Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean; Status?: InventoryItemStatus }, signal?: AbortSignal): Promise<OffsetPageOfInventoryItemResponse> {
  return apiClient.request<OffsetPageOfInventoryItemResponse>({ method: "GET", path: "/t/{slug}/api/v1/inventory", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantInventory: POST /t/{slug}/api/v1/inventory */
export function postInventory(slug: string, body: CreateInventoryItemRequest, signal?: AbortSignal): Promise<InventoryItemResponse> {
  return apiClient.request<InventoryItemResponse>({ method: "POST", path: "/t/{slug}/api/v1/inventory", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantInventory: GET /t/{slug}/api/v1/inventory/{id} */
export function getInventoryById(slug: string, id: string, signal?: AbortSignal): Promise<InventoryItemResponse> {
  return apiClient.request<InventoryItemResponse>({ method: "GET", path: `/t/{slug}/api/v1/inventory/${encodeURIComponent(String(id))}`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantInventory: PUT /t/{slug}/api/v1/inventory/{id} */
export function putInventoryById(slug: string, id: string, body: UpdateInventoryItemRequest, signal?: AbortSignal): Promise<InventoryItemResponse> {
  return apiClient.request<InventoryItemResponse>({ method: "PUT", path: `/t/{slug}/api/v1/inventory/${encodeURIComponent(String(id))}`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantInventory: POST /t/{slug}/api/v1/inventory/{id}/deactivate */
export function postInventoryByIdDeactivate(slug: string, id: string, body: InventoryItemLifecycleRequest, signal?: AbortSignal): Promise<InventoryItemResponse> {
  return apiClient.request<InventoryItemResponse>({ method: "POST", path: `/t/{slug}/api/v1/inventory/${encodeURIComponent(String(id))}/deactivate`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantInventory: POST /t/{slug}/api/v1/inventory/{id}/reactivate */
export function postInventoryByIdReactivate(slug: string, id: string, body: InventoryItemLifecycleRequest, signal?: AbortSignal): Promise<InventoryItemResponse> {
  return apiClient.request<InventoryItemResponse>({ method: "POST", path: `/t/{slug}/api/v1/inventory/${encodeURIComponent(String(id))}/reactivate`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantInventory: GET /t/{slug}/api/v1/inventory/branches/{branchId}/batches */
export function getInventoryBranchesByBranchIdBatches(slug: string, branchId: string, query?: { BranchId?: string; ItemId?: string; ExpiryFrom?: string; ExpiryTo?: string; Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean }, signal?: AbortSignal): Promise<OffsetPageOfInventoryBatchResponse> {
  return apiClient.request<OffsetPageOfInventoryBatchResponse>({ method: "GET", path: `/t/{slug}/api/v1/inventory/branches/${encodeURIComponent(String(branchId))}/batches`, tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantInventory: POST /t/{slug}/api/v1/inventory/branches/{branchId}/batches */
export function postInventoryBranchesByBranchIdBatches(slug: string, branchId: string, body: ReceiveStockRequest, signal?: AbortSignal, idempotencyKey?: string): Promise<InventoryBatchResponse> {
  return apiClient.request<InventoryBatchResponse>({ method: "POST", path: `/t/{slug}/api/v1/inventory/branches/${encodeURIComponent(String(branchId))}/batches`, tenantSlug: slug, authScope: "tenant", headers: { "Idempotency-Key": resolveIdempotencyKey(idempotencyKey) }, body, signal });
}

/** TenantInventory: GET /t/{slug}/api/v1/inventory/stock */
export function getInventoryStock(slug: string, query?: { BranchId?: string; ItemId?: string; Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean }, signal?: AbortSignal): Promise<OffsetPageOfStockLevelResponse> {
  return apiClient.request<OffsetPageOfStockLevelResponse>({ method: "GET", path: "/t/{slug}/api/v1/inventory/stock", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantInventory: GET /t/{slug}/api/v1/inventory/alerts */
export function getInventoryAlerts(slug: string, query?: { Kind?: InventoryAlertKind; State?: InventoryAlertState; BranchId?: string; Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean }, signal?: AbortSignal): Promise<OffsetPageOfInventoryAlertResponse> {
  return apiClient.request<OffsetPageOfInventoryAlertResponse>({ method: "GET", path: "/t/{slug}/api/v1/inventory/alerts", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantInventory: GET /t/{slug}/api/v1/inventory/movements */
export function getInventoryMovements(slug: string, query?: { BranchId?: string; ItemId?: string; Type?: StockMovementType; CreatedFrom?: string; CreatedTo?: string; Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean }, signal?: AbortSignal): Promise<OffsetPageOfStockMovementResponse> {
  return apiClient.request<OffsetPageOfStockMovementResponse>({ method: "GET", path: "/t/{slug}/api/v1/inventory/movements", tenantSlug: slug, authScope: "tenant", query, signal });
}
