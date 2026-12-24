import { apiClient, resolveIdempotencyKey } from "../client/api-client";
import type {
  CreateMenuCategoryRequest,
  CreateProductRequest,
  MenuCategoryLifecycleRequest,
  MenuCategoryResponse,
  MenuImportDraftItemResponse,
  MenuImportSessionResponse,
  OffsetPageOfMenuCategoryTreeNodeResponse,
  OffsetPageOfMenuImportSessionResponse,
  OffsetPageOfProductListItemResponse,
  OffsetPageOfPromoBannerResponse,
  ProductKind,
  ProductLifecycleRequest,
  ProductResponse,
  ProductStationAssignmentResponse,
  ProductStatus,
  PromoBannerLifecycleRequest,
  PromoBannerResponse,
  ReorderPromoBannersRequest,
  SetProductStationAssignmentRequest,
  SortDirection,
  UpdateMenuCategoryRequest,
  UpdateMenuImportDraftItemRequest,
  UpdateProductRequest,
  UpdatePromoBannerRequest,
} from "../contracts/swagger.types";

/** TenantMenuCategories: GET /t/{slug}/api/v1/menu/categories */
export function getMenuCategories(slug: string, query?: { Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean; includeInactive?: boolean }, signal?: AbortSignal): Promise<OffsetPageOfMenuCategoryTreeNodeResponse> {
  return apiClient.request<OffsetPageOfMenuCategoryTreeNodeResponse>({ method: "GET", path: "/t/{slug}/api/v1/menu/categories", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantMenuCategories: POST /t/{slug}/api/v1/menu/categories */
export function postMenuCategories(slug: string, body: CreateMenuCategoryRequest, signal?: AbortSignal): Promise<MenuCategoryResponse> {
  return apiClient.request<MenuCategoryResponse>({ method: "POST", path: "/t/{slug}/api/v1/menu/categories", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantMenuCategories: GET /t/{slug}/api/v1/menu/categories/{id} */
export function getMenuCategoriesById(slug: string, id: string, signal?: AbortSignal): Promise<MenuCategoryResponse> {
  return apiClient.request<MenuCategoryResponse>({ method: "GET", path: `/t/{slug}/api/v1/menu/categories/${encodeURIComponent(String(id))}`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantMenuCategories: PUT /t/{slug}/api/v1/menu/categories/{id} */
export function putMenuCategoriesById(slug: string, id: string, body: UpdateMenuCategoryRequest, signal?: AbortSignal): Promise<MenuCategoryResponse> {
  return apiClient.request<MenuCategoryResponse>({ method: "PUT", path: `/t/{slug}/api/v1/menu/categories/${encodeURIComponent(String(id))}`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantMenuCategories: POST /t/{slug}/api/v1/menu/categories/{id}/deactivate */
export function postMenuCategoriesByIdDeactivate(slug: string, id: string, body: MenuCategoryLifecycleRequest, signal?: AbortSignal): Promise<MenuCategoryResponse> {
  return apiClient.request<MenuCategoryResponse>({ method: "POST", path: `/t/{slug}/api/v1/menu/categories/${encodeURIComponent(String(id))}/deactivate`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantMenuCategories: POST /t/{slug}/api/v1/menu/categories/{id}/reactivate */
export function postMenuCategoriesByIdReactivate(slug: string, id: string, body: MenuCategoryLifecycleRequest, signal?: AbortSignal): Promise<MenuCategoryResponse> {
  return apiClient.request<MenuCategoryResponse>({ method: "POST", path: `/t/{slug}/api/v1/menu/categories/${encodeURIComponent(String(id))}/reactivate`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantMenuImports: GET /t/{slug}/api/v1/menu/imports */
export function getMenuImports(slug: string, query?: { Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean }, signal?: AbortSignal): Promise<OffsetPageOfMenuImportSessionResponse> {
  return apiClient.request<OffsetPageOfMenuImportSessionResponse>({ method: "GET", path: "/t/{slug}/api/v1/menu/imports", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantMenuImports: POST /t/{slug}/api/v1/menu/imports (multipart/form-data) */
export function postMenuImports(slug: string, body: FormData, signal?: AbortSignal): Promise<MenuImportSessionResponse> {
  return apiClient.request<MenuImportSessionResponse>({ method: "POST", path: "/t/{slug}/api/v1/menu/imports", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantMenuImports: GET /t/{slug}/api/v1/menu/imports/{id} */
export function getMenuImportsById(slug: string, id: string, signal?: AbortSignal): Promise<MenuImportSessionResponse> {
  return apiClient.request<MenuImportSessionResponse>({ method: "GET", path: `/t/{slug}/api/v1/menu/imports/${encodeURIComponent(String(id))}`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantMenuImports: POST /t/{slug}/api/v1/menu/imports/{id}/extract */
export function postMenuImportsByIdExtract(slug: string, id: string, signal?: AbortSignal): Promise<MenuImportSessionResponse> {
  return apiClient.request<MenuImportSessionResponse>({ method: "POST", path: `/t/{slug}/api/v1/menu/imports/${encodeURIComponent(String(id))}/extract`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantMenuImports: GET /t/{slug}/api/v1/menu/imports/{id}/items */
export function getMenuImportsByIdItems(slug: string, id: string, signal?: AbortSignal): Promise<(MenuImportDraftItemResponse)[]> {
  return apiClient.request<(MenuImportDraftItemResponse)[]>({ method: "GET", path: `/t/{slug}/api/v1/menu/imports/${encodeURIComponent(String(id))}/items`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantMenuImports: PUT /t/{slug}/api/v1/menu/imports/{id}/items/{itemId} */
export function putMenuImportsByIdItemsByItemId(slug: string, id: string, itemId: string, body: UpdateMenuImportDraftItemRequest, signal?: AbortSignal): Promise<MenuImportDraftItemResponse> {
  return apiClient.request<MenuImportDraftItemResponse>({ method: "PUT", path: `/t/{slug}/api/v1/menu/imports/${encodeURIComponent(String(id))}/items/${encodeURIComponent(String(itemId))}`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantMenuImports: DELETE /t/{slug}/api/v1/menu/imports/{id}/items/{itemId} */
export function deleteMenuImportsByIdItemsByItemId(slug: string, id: string, itemId: string, signal?: AbortSignal): Promise<void> {
  return apiClient.request<void>({ method: "DELETE", path: `/t/{slug}/api/v1/menu/imports/${encodeURIComponent(String(id))}/items/${encodeURIComponent(String(itemId))}`, tenantSlug: slug, authScope: "tenant", responseType: "void", signal });
}

/** TenantMenuImports: POST /t/{slug}/api/v1/menu/imports/{id}/discard */
export function postMenuImportsByIdDiscard(slug: string, id: string, signal?: AbortSignal): Promise<MenuImportSessionResponse> {
  return apiClient.request<MenuImportSessionResponse>({ method: "POST", path: `/t/{slug}/api/v1/menu/imports/${encodeURIComponent(String(id))}/discard`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantMenuImports: POST /t/{slug}/api/v1/menu/imports/{id}/apply */
export function postMenuImportsByIdApply(slug: string, id: string, signal?: AbortSignal, idempotencyKey?: string): Promise<MenuImportSessionResponse> {
  return apiClient.request<MenuImportSessionResponse>({ method: "POST", path: `/t/{slug}/api/v1/menu/imports/${encodeURIComponent(String(id))}/apply`, tenantSlug: slug, authScope: "tenant", headers: { "Idempotency-Key": resolveIdempotencyKey(idempotencyKey) }, signal });
}

/** TenantProducts: GET /t/{slug}/api/v1/menu/products */
export function getMenuProducts(slug: string, query?: { Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean; IncludeHiddenCategories?: boolean; Sort?: string; SortDirection?: SortDirection; CategoryId?: string; Kind?: ProductKind; Caffeine?: boolean; Tag?: string; Status?: ProductStatus; Search?: string }, signal?: AbortSignal): Promise<OffsetPageOfProductListItemResponse> {
  return apiClient.request<OffsetPageOfProductListItemResponse>({ method: "GET", path: "/t/{slug}/api/v1/menu/products", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantProducts: POST /t/{slug}/api/v1/menu/products */
export function postMenuProducts(slug: string, body: CreateProductRequest, signal?: AbortSignal): Promise<ProductResponse> {
  return apiClient.request<ProductResponse>({ method: "POST", path: "/t/{slug}/api/v1/menu/products", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantProducts: GET /t/{slug}/api/v1/menu/products/{id} */
export function getMenuProductsById(slug: string, id: string, query?: { includeHiddenCategories?: boolean }, signal?: AbortSignal): Promise<ProductResponse> {
  return apiClient.request<ProductResponse>({ method: "GET", path: `/t/{slug}/api/v1/menu/products/${encodeURIComponent(String(id))}`, tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantProducts: PUT /t/{slug}/api/v1/menu/products/{id} */
export function putMenuProductsById(slug: string, id: string, body: UpdateProductRequest, signal?: AbortSignal): Promise<ProductResponse> {
  return apiClient.request<ProductResponse>({ method: "PUT", path: `/t/{slug}/api/v1/menu/products/${encodeURIComponent(String(id))}`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantProducts: POST /t/{slug}/api/v1/menu/products/{id}/deactivate */
export function postMenuProductsByIdDeactivate(slug: string, id: string, body: ProductLifecycleRequest, query?: { includeHiddenCategories?: boolean }, signal?: AbortSignal): Promise<ProductResponse> {
  return apiClient.request<ProductResponse>({ method: "POST", path: `/t/{slug}/api/v1/menu/products/${encodeURIComponent(String(id))}/deactivate`, tenantSlug: slug, authScope: "tenant", query, body, signal });
}

/** TenantProducts: POST /t/{slug}/api/v1/menu/products/{id}/reactivate */
export function postMenuProductsByIdReactivate(slug: string, id: string, body: ProductLifecycleRequest, query?: { includeHiddenCategories?: boolean }, signal?: AbortSignal): Promise<ProductResponse> {
  return apiClient.request<ProductResponse>({ method: "POST", path: `/t/{slug}/api/v1/menu/products/${encodeURIComponent(String(id))}/reactivate`, tenantSlug: slug, authScope: "tenant", query, body, signal });
}

/** TenantProductStationAssignments: GET /t/{slug}/api/v1/branches/{branchId}/menu/products/{productId}/station-assignment */
export function getBranchesByBranchIdMenuProductsByProductIdStationAssignment(slug: string, branchId: string, productId: string, signal?: AbortSignal): Promise<ProductStationAssignmentResponse> {
  return apiClient.request<ProductStationAssignmentResponse>({ method: "GET", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/menu/products/${encodeURIComponent(String(productId))}/station-assignment`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantProductStationAssignments: PUT /t/{slug}/api/v1/branches/{branchId}/menu/products/{productId}/station-assignment */
export function putBranchesByBranchIdMenuProductsByProductIdStationAssignment(slug: string, branchId: string, productId: string, body: SetProductStationAssignmentRequest, signal?: AbortSignal): Promise<ProductStationAssignmentResponse> {
  return apiClient.request<ProductStationAssignmentResponse>({ method: "PUT", path: `/t/{slug}/api/v1/branches/${encodeURIComponent(String(branchId))}/menu/products/${encodeURIComponent(String(productId))}/station-assignment`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantPromoBanners: GET /t/{slug}/api/v1/promotions/banners */
export function getPromotionsBanners(slug: string, query?: { Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean }, signal?: AbortSignal): Promise<OffsetPageOfPromoBannerResponse> {
  return apiClient.request<OffsetPageOfPromoBannerResponse>({ method: "GET", path: "/t/{slug}/api/v1/promotions/banners", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantPromoBanners: POST /t/{slug}/api/v1/promotions/banners (multipart/form-data) */
export function postPromotionsBanners(slug: string, body: FormData, signal?: AbortSignal): Promise<PromoBannerResponse> {
  return apiClient.request<PromoBannerResponse>({ method: "POST", path: "/t/{slug}/api/v1/promotions/banners", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantPromoBanners: GET /t/{slug}/api/v1/promotions/banners/{id} */
export function getPromotionsBannersById(slug: string, id: string, signal?: AbortSignal): Promise<PromoBannerResponse> {
  return apiClient.request<PromoBannerResponse>({ method: "GET", path: `/t/{slug}/api/v1/promotions/banners/${encodeURIComponent(String(id))}`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantPromoBanners: PUT /t/{slug}/api/v1/promotions/banners/{id} */
export function putPromotionsBannersById(slug: string, id: string, body: UpdatePromoBannerRequest, signal?: AbortSignal): Promise<PromoBannerResponse> {
  return apiClient.request<PromoBannerResponse>({ method: "PUT", path: `/t/{slug}/api/v1/promotions/banners/${encodeURIComponent(String(id))}`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantPromoBanners: PUT /t/{slug}/api/v1/promotions/banners/order */
export function putPromotionsBannersOrder(slug: string, body: ReorderPromoBannersRequest, signal?: AbortSignal): Promise<(PromoBannerResponse)[]> {
  return apiClient.request<(PromoBannerResponse)[]>({ method: "PUT", path: "/t/{slug}/api/v1/promotions/banners/order", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantPromoBanners: POST /t/{slug}/api/v1/promotions/banners/{id}/deactivate */
export function postPromotionsBannersByIdDeactivate(slug: string, id: string, body: PromoBannerLifecycleRequest, signal?: AbortSignal): Promise<PromoBannerResponse> {
  return apiClient.request<PromoBannerResponse>({ method: "POST", path: `/t/{slug}/api/v1/promotions/banners/${encodeURIComponent(String(id))}/deactivate`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantPromoBanners: POST /t/{slug}/api/v1/promotions/banners/{id}/reactivate */
export function postPromotionsBannersByIdReactivate(slug: string, id: string, body: PromoBannerLifecycleRequest, signal?: AbortSignal): Promise<PromoBannerResponse> {
  return apiClient.request<PromoBannerResponse>({ method: "POST", path: `/t/{slug}/api/v1/promotions/banners/${encodeURIComponent(String(id))}/reactivate`, tenantSlug: slug, authScope: "tenant", body, signal });
}
