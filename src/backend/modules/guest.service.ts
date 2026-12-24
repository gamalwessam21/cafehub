import { apiClient, resolveIdempotencyKey } from "../client/api-client";
import type {
  GuestBannerResponse,
  GuestMuteResponse,
  GuestMuteSummaryEntry,
  GuestOrderResponse,
  GuestOrderStatus,
  GuestPaymentOptionsResponse,
  GuestQrContext,
  GuestRefundRequestStatus,
  GuestRefundablePayment,
  GuestWifiInfo,
  MuteGuestDeviceRequest,
  OffsetPageOfGuestMenuItemResponse,
  OffsetPageOfGuestMuteListItem,
  ProductDiscoveryRequest,
  ProductDiscoveryResult,
  ProductKind,
  ReceiptDetail,
  SortDirection,
  SubmitGuestOrderRequest,
  SubmitGuestRefundRequestResult,
  SubmitPaymentProofResult,
  SubmitWifiOrderRequest,
} from "../contracts/swagger.types";

/** TenantGuestBills: GET /t/{slug}/api/v1/guest/bills/{billReference}/payments */
export function getGuestBillsByBillReferencePayments(slug: string, billReference: string, signal?: AbortSignal): Promise<(GuestRefundablePayment)[]> {
  return apiClient.request<(GuestRefundablePayment)[]>({ method: "GET", path: `/t/{slug}/api/v1/guest/bills/${encodeURIComponent(String(billReference))}/payments`, tenantSlug: slug, authScope: "public", signal });
}

/** TenantGuestBills: POST /t/{slug}/api/v1/guest/bills/{billReference}/refund-requests (multipart/form-data) */
export function postGuestBillsByBillReferenceRefundRequests(slug: string, billReference: string, body: FormData, signal?: AbortSignal, idempotencyKey?: string): Promise<SubmitGuestRefundRequestResult> {
  return apiClient.request<SubmitGuestRefundRequestResult>({ method: "POST", path: `/t/{slug}/api/v1/guest/bills/${encodeURIComponent(String(billReference))}/refund-requests`, tenantSlug: slug, authScope: "public", headers: { "Idempotency-Key": resolveIdempotencyKey(idempotencyKey) }, body, signal });
}

/** TenantGuestBills: POST /t/{slug}/api/v1/guest/bills/{billReference}/payment-proofs */
export function postGuestBillsByBillReferencePaymentProofs(slug: string, billReference: string, body: Record<string, unknown>, signal?: AbortSignal, idempotencyKey?: string): Promise<SubmitPaymentProofResult> {
  return apiClient.request<SubmitPaymentProofResult>({ method: "POST", path: `/t/{slug}/api/v1/guest/bills/${encodeURIComponent(String(billReference))}/payment-proofs`, tenantSlug: slug, authScope: "public", headers: { "Idempotency-Key": resolveIdempotencyKey(idempotencyKey) }, body, signal });
}

/** TenantGuestMedia: GET /t/{slug}/api/v1/guest/media/{key} */
export function getGuestMediaByKey(slug: string, key: string, signal?: AbortSignal): Promise<void> {
  return apiClient.request<void>({ method: "GET", path: `/t/{slug}/api/v1/guest/media/${encodeURIComponent(String(key))}`, tenantSlug: slug, authScope: "public", responseType: "void", signal });
}

/** TenantGuestMutes: GET /t/{slug}/api/v1/guest-mutes */
export function getGuestMutes(slug: string, query?: { Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean; BranchId?: string; Active?: boolean; MutedByUserId?: string }, signal?: AbortSignal): Promise<OffsetPageOfGuestMuteListItem> {
  return apiClient.request<OffsetPageOfGuestMuteListItem>({ method: "GET", path: "/t/{slug}/api/v1/guest-mutes", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantGuestMutes: POST /t/{slug}/api/v1/guest-mutes */
export function postGuestMutes(slug: string, body: MuteGuestDeviceRequest, signal?: AbortSignal): Promise<GuestMuteResponse> {
  return apiClient.request<GuestMuteResponse>({ method: "POST", path: "/t/{slug}/api/v1/guest-mutes", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantGuestMutes: POST /t/{slug}/api/v1/guest-mutes/{muteId}/lift */
export function postGuestMutesByMuteIdLift(slug: string, muteId: string, signal?: AbortSignal): Promise<GuestMuteResponse> {
  return apiClient.request<GuestMuteResponse>({ method: "POST", path: `/t/{slug}/api/v1/guest-mutes/${encodeURIComponent(String(muteId))}/lift`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantGuestMutes: GET /t/{slug}/api/v1/guest-mutes/summary */
export function getGuestMutesSummary(slug: string, query?: { BranchId?: string; From?: string; To?: string }, signal?: AbortSignal): Promise<(GuestMuteSummaryEntry)[]> {
  return apiClient.request<(GuestMuteSummaryEntry)[]>({ method: "GET", path: "/t/{slug}/api/v1/guest-mutes/summary", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantGuestOrders: POST /t/{slug}/api/v1/guest/orders */
export function postGuestOrders(slug: string, body: SubmitGuestOrderRequest, signal?: AbortSignal, idempotencyKey?: string): Promise<GuestOrderResponse> {
  return apiClient.request<GuestOrderResponse>({ method: "POST", path: "/t/{slug}/api/v1/guest/orders", tenantSlug: slug, authScope: "public", headers: { "Idempotency-Key": resolveIdempotencyKey(idempotencyKey) }, body, signal });
}

/** TenantGuestOrders: GET /t/{slug}/api/v1/guest/orders/{publicReference} */
export function getGuestOrdersByPublicReference(slug: string, publicReference: string, signal?: AbortSignal): Promise<GuestOrderStatus> {
  return apiClient.request<GuestOrderStatus>({ method: "GET", path: `/t/{slug}/api/v1/guest/orders/${encodeURIComponent(String(publicReference))}`, tenantSlug: slug, authScope: "public", signal });
}

/** TenantGuestQr: GET /t/{slug}/api/v1/guest/qr/{code} */
export function getGuestQrByCode(slug: string, code: string, signal?: AbortSignal): Promise<GuestQrContext> {
  return apiClient.request<GuestQrContext>({ method: "GET", path: `/t/{slug}/api/v1/guest/qr/${encodeURIComponent(String(code))}`, tenantSlug: slug, authScope: "public", signal });
}

/** TenantGuestQr: GET /t/{slug}/api/v1/guest/qr/{code}/menu */
export function getGuestQrByCodeMenu(slug: string, code: string, query?: { Code?: string; Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean; Sort?: string; SortDirection?: SortDirection; Search?: string; CategoryId?: string; Kind?: ProductKind; Caffeine?: boolean; Tag?: string }, signal?: AbortSignal): Promise<OffsetPageOfGuestMenuItemResponse> {
  return apiClient.request<OffsetPageOfGuestMenuItemResponse>({ method: "GET", path: `/t/{slug}/api/v1/guest/qr/${encodeURIComponent(String(code))}/menu`, tenantSlug: slug, authScope: "public", query, signal });
}

/** TenantGuestQr: GET /t/{slug}/api/v1/guest/qr/{code}/banners */
export function getGuestQrByCodeBanners(slug: string, code: string, signal?: AbortSignal): Promise<(GuestBannerResponse)[]> {
  return apiClient.request<(GuestBannerResponse)[]>({ method: "GET", path: `/t/{slug}/api/v1/guest/qr/${encodeURIComponent(String(code))}/banners`, tenantSlug: slug, authScope: "public", signal });
}

/** TenantGuestQr: POST /t/{slug}/api/v1/guest/qr/{code}/discovery */
export function postGuestQrByCodeDiscovery(slug: string, code: string, body: ProductDiscoveryRequest, signal?: AbortSignal): Promise<ProductDiscoveryResult> {
  return apiClient.request<ProductDiscoveryResult>({ method: "POST", path: `/t/{slug}/api/v1/guest/qr/${encodeURIComponent(String(code))}/discovery`, tenantSlug: slug, authScope: "public", body, signal });
}

/** TenantGuestQr: GET /t/{slug}/api/v1/guest/qr/{code}/payment-options */
export function getGuestQrByCodePaymentOptions(slug: string, code: string, signal?: AbortSignal): Promise<GuestPaymentOptionsResponse> {
  return apiClient.request<GuestPaymentOptionsResponse>({ method: "GET", path: `/t/{slug}/api/v1/guest/qr/${encodeURIComponent(String(code))}/payment-options`, tenantSlug: slug, authScope: "public", signal });
}

/** TenantGuestReceipts: GET /t/{slug}/api/v1/guest/receipts/{billReference} */
export function getGuestReceiptsByBillReference(slug: string, billReference: string, signal?: AbortSignal): Promise<ReceiptDetail> {
  return apiClient.request<ReceiptDetail>({ method: "GET", path: `/t/{slug}/api/v1/guest/receipts/${encodeURIComponent(String(billReference))}`, tenantSlug: slug, authScope: "public", signal });
}

/** TenantGuestRefundRequests: GET /t/{slug}/api/v1/guest/refund-requests/{publicReference} */
export function getGuestRefundRequestsByPublicReference(slug: string, publicReference: string, signal?: AbortSignal): Promise<GuestRefundRequestStatus> {
  return apiClient.request<GuestRefundRequestStatus>({ method: "GET", path: `/t/{slug}/api/v1/guest/refund-requests/${encodeURIComponent(String(publicReference))}`, tenantSlug: slug, authScope: "public", signal });
}

/** TenantGuestWifi: POST /t/{slug}/api/v1/guest/wifi/{code}/orders */
export function postGuestWifiByCodeOrders(slug: string, code: string, body: SubmitWifiOrderRequest, signal?: AbortSignal, idempotencyKey?: string): Promise<GuestOrderResponse> {
  return apiClient.request<GuestOrderResponse>({ method: "POST", path: `/t/{slug}/api/v1/guest/wifi/${encodeURIComponent(String(code))}/orders`, tenantSlug: slug, authScope: "public", headers: { "Idempotency-Key": resolveIdempotencyKey(idempotencyKey) }, body, signal });
}

/** TenantGuestWifi: GET /t/{slug}/api/v1/guest/wifi/{code} */
export function getGuestWifiByCode(slug: string, code: string, signal?: AbortSignal): Promise<GuestWifiInfo> {
  return apiClient.request<GuestWifiInfo>({ method: "GET", path: `/t/{slug}/api/v1/guest/wifi/${encodeURIComponent(String(code))}`, tenantSlug: slug, authScope: "public", signal });
}
