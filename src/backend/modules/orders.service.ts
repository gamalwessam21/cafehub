import { apiClient, resolveIdempotencyKey } from "../client/api-client";
import type {
  AssignRefundRequestRequest,
  AssignRefundRequestResult,
  AssistedOrderResponse,
  BillDetail,
  BillStatus,
  ChangeRefundRequestStatusRequest,
  ChangeRefundRequestStatusResult,
  CloseBillRequest,
  ConfirmCashPaymentRequest,
  ConfirmCashPaymentResult,
  ConfirmPaymentRequest,
  ConfirmPaymentResult,
  OffsetPageOfBillListItem,
  OffsetPageOfMissedResponseSummaryEntry,
  OffsetPageOfOrderFeedItem,
  OffsetPageOfPaymentListItem,
  OffsetPageOfRefundRequestListItem,
  OrderDecisionResult,
  OrderFeedItem,
  PaymentSettingsResponse,
  PaymentStatus,
  ReceiptDetail,
  RefundRequestDetail,
  RefundRequestStatus,
  RejectOrderRequest,
  RejectPaymentRequest,
  RejectPaymentResult,
  SubmitAssistedOrderRequest,
  UpdatePaymentSettingsRequest,
} from "../contracts/swagger.types";

/** TenantBills: GET /t/{slug}/api/v1/bills */
export function getBills(slug: string, query?: { Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean; BranchId?: string; TableId?: string; Status?: BillStatus }, signal?: AbortSignal): Promise<OffsetPageOfBillListItem> {
  return apiClient.request<OffsetPageOfBillListItem>({ method: "GET", path: "/t/{slug}/api/v1/bills", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantBills: GET /t/{slug}/api/v1/bills/{billId} */
export function getBillsByBillId(slug: string, billId: string, signal?: AbortSignal): Promise<BillDetail> {
  return apiClient.request<BillDetail>({ method: "GET", path: `/t/{slug}/api/v1/bills/${encodeURIComponent(String(billId))}`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantBills: POST /t/{slug}/api/v1/bills/{billId}/payments/cash */
export function postBillsByBillIdPaymentsCash(slug: string, billId: string, body: ConfirmCashPaymentRequest, signal?: AbortSignal, idempotencyKey?: string): Promise<ConfirmCashPaymentResult> {
  return apiClient.request<ConfirmCashPaymentResult>({ method: "POST", path: `/t/{slug}/api/v1/bills/${encodeURIComponent(String(billId))}/payments/cash`, tenantSlug: slug, authScope: "tenant", headers: { "Idempotency-Key": resolveIdempotencyKey(idempotencyKey) }, body, signal });
}

/** TenantBills: GET /t/{slug}/api/v1/bills/{billId}/receipt */
export function getBillsByBillIdReceipt(slug: string, billId: string, signal?: AbortSignal): Promise<ReceiptDetail> {
  return apiClient.request<ReceiptDetail>({ method: "GET", path: `/t/{slug}/api/v1/bills/${encodeURIComponent(String(billId))}/receipt`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantBills: POST /t/{slug}/api/v1/bills/{billId}/close */
export function postBillsByBillIdClose(slug: string, billId: string, body: CloseBillRequest, signal?: AbortSignal): Promise<BillDetail> {
  return apiClient.request<BillDetail>({ method: "POST", path: `/t/{slug}/api/v1/bills/${encodeURIComponent(String(billId))}/close`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantOrders: GET /t/{slug}/api/v1/orders */
export function getOrders(slug: string, query?: { Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean; BranchId?: string; Status?: string; UpdatedSince?: string; IncludeMuted?: boolean }, signal?: AbortSignal): Promise<OffsetPageOfOrderFeedItem> {
  return apiClient.request<OffsetPageOfOrderFeedItem>({ method: "GET", path: "/t/{slug}/api/v1/orders", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantOrders: GET /t/{slug}/api/v1/orders/{orderId} */
export function getOrdersByOrderId(slug: string, orderId: string, signal?: AbortSignal): Promise<OrderFeedItem> {
  return apiClient.request<OrderFeedItem>({ method: "GET", path: `/t/{slug}/api/v1/orders/${encodeURIComponent(String(orderId))}`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantOrders: POST /t/{slug}/api/v1/orders/{orderId}/accept */
export function postOrdersByOrderIdAccept(slug: string, orderId: string, signal?: AbortSignal): Promise<OrderDecisionResult> {
  return apiClient.request<OrderDecisionResult>({ method: "POST", path: `/t/{slug}/api/v1/orders/${encodeURIComponent(String(orderId))}/accept`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantOrders: POST /t/{slug}/api/v1/orders/{orderId}/reject */
export function postOrdersByOrderIdReject(slug: string, orderId: string, body: RejectOrderRequest, signal?: AbortSignal): Promise<OrderDecisionResult> {
  return apiClient.request<OrderDecisionResult>({ method: "POST", path: `/t/{slug}/api/v1/orders/${encodeURIComponent(String(orderId))}/reject`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantOrders: POST /t/{slug}/api/v1/orders/assisted */
export function postOrdersAssisted(slug: string, body: SubmitAssistedOrderRequest, signal?: AbortSignal, idempotencyKey?: string): Promise<AssistedOrderResponse> {
  return apiClient.request<AssistedOrderResponse>({ method: "POST", path: "/t/{slug}/api/v1/orders/assisted", tenantSlug: slug, authScope: "tenant", headers: { "Idempotency-Key": resolveIdempotencyKey(idempotencyKey) }, body, signal });
}

/** TenantOrders: GET /t/{slug}/api/v1/orders/missed-summary */
export function getOrdersMissedSummary(slug: string, query?: { Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean; BranchId?: string; From?: string; To?: string }, signal?: AbortSignal): Promise<OffsetPageOfMissedResponseSummaryEntry> {
  return apiClient.request<OffsetPageOfMissedResponseSummaryEntry>({ method: "GET", path: "/t/{slug}/api/v1/orders/missed-summary", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantPayments: GET /t/{slug}/api/v1/payments */
export function getPayments(slug: string, query?: { Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean; BranchId?: string; BillId?: string; Status?: PaymentStatus }, signal?: AbortSignal): Promise<OffsetPageOfPaymentListItem> {
  return apiClient.request<OffsetPageOfPaymentListItem>({ method: "GET", path: "/t/{slug}/api/v1/payments", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantPayments: GET /t/{slug}/api/v1/payments/{paymentId}/proof */
export function getPaymentsByPaymentIdProof(slug: string, paymentId: string, signal?: AbortSignal): Promise<void> {
  return apiClient.request<void>({ method: "GET", path: `/t/{slug}/api/v1/payments/${encodeURIComponent(String(paymentId))}/proof`, tenantSlug: slug, authScope: "tenant", responseType: "void", signal });
}

/** TenantPayments: POST /t/{slug}/api/v1/payments/{paymentId}/confirm */
export function postPaymentsByPaymentIdConfirm(slug: string, paymentId: string, body: ConfirmPaymentRequest, signal?: AbortSignal): Promise<ConfirmPaymentResult> {
  return apiClient.request<ConfirmPaymentResult>({ method: "POST", path: `/t/{slug}/api/v1/payments/${encodeURIComponent(String(paymentId))}/confirm`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantPayments: POST /t/{slug}/api/v1/payments/{paymentId}/reject */
export function postPaymentsByPaymentIdReject(slug: string, paymentId: string, body: RejectPaymentRequest, signal?: AbortSignal): Promise<RejectPaymentResult> {
  return apiClient.request<RejectPaymentResult>({ method: "POST", path: `/t/{slug}/api/v1/payments/${encodeURIComponent(String(paymentId))}/reject`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantPaymentSettings: GET /t/{slug}/api/v1/payment-settings */
export function getPaymentSettings(slug: string, signal?: AbortSignal): Promise<PaymentSettingsResponse> {
  return apiClient.request<PaymentSettingsResponse>({ method: "GET", path: "/t/{slug}/api/v1/payment-settings", tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantPaymentSettings: PUT /t/{slug}/api/v1/payment-settings */
export function putPaymentSettings(slug: string, body: UpdatePaymentSettingsRequest, signal?: AbortSignal): Promise<PaymentSettingsResponse> {
  return apiClient.request<PaymentSettingsResponse>({ method: "PUT", path: "/t/{slug}/api/v1/payment-settings", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantReceipts: GET /t/{slug}/api/v1/receipts/{receiptId} */
export function getReceiptsByReceiptId(slug: string, receiptId: string, signal?: AbortSignal): Promise<ReceiptDetail> {
  return apiClient.request<ReceiptDetail>({ method: "GET", path: `/t/{slug}/api/v1/receipts/${encodeURIComponent(String(receiptId))}`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantRefundRequests: GET /t/{slug}/api/v1/refund-requests */
export function getRefundRequests(slug: string, query?: { Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean; BranchId?: string; Status?: RefundRequestStatus; AssignedUserId?: string; BillId?: string }, signal?: AbortSignal): Promise<OffsetPageOfRefundRequestListItem> {
  return apiClient.request<OffsetPageOfRefundRequestListItem>({ method: "GET", path: "/t/{slug}/api/v1/refund-requests", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantRefundRequests: GET /t/{slug}/api/v1/refund-requests/{refundRequestId} */
export function getRefundRequestsByRefundRequestId(slug: string, refundRequestId: string, signal?: AbortSignal): Promise<RefundRequestDetail> {
  return apiClient.request<RefundRequestDetail>({ method: "GET", path: `/t/{slug}/api/v1/refund-requests/${encodeURIComponent(String(refundRequestId))}`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantRefundRequests: POST /t/{slug}/api/v1/refund-requests/{refundRequestId}/assign */
export function postRefundRequestsByRefundRequestIdAssign(slug: string, refundRequestId: string, body: AssignRefundRequestRequest, signal?: AbortSignal): Promise<AssignRefundRequestResult> {
  return apiClient.request<AssignRefundRequestResult>({ method: "POST", path: `/t/{slug}/api/v1/refund-requests/${encodeURIComponent(String(refundRequestId))}/assign`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantRefundRequests: POST /t/{slug}/api/v1/refund-requests/{refundRequestId}/status */
export function postRefundRequestsByRefundRequestIdStatus(slug: string, refundRequestId: string, body: ChangeRefundRequestStatusRequest, signal?: AbortSignal): Promise<ChangeRefundRequestStatusResult> {
  return apiClient.request<ChangeRefundRequestStatusResult>({ method: "POST", path: `/t/{slug}/api/v1/refund-requests/${encodeURIComponent(String(refundRequestId))}/status`, tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantRefundRequests: GET /t/{slug}/api/v1/refund-requests/{refundRequestId}/attachments/{attachmentId} */
export function getRefundRequestsByRefundRequestIdAttachmentsByAttachmentId(slug: string, refundRequestId: string, attachmentId: string, signal?: AbortSignal): Promise<void> {
  return apiClient.request<void>({ method: "GET", path: `/t/{slug}/api/v1/refund-requests/${encodeURIComponent(String(refundRequestId))}/attachments/${encodeURIComponent(String(attachmentId))}`, tenantSlug: slug, authScope: "tenant", responseType: "void", signal });
}
