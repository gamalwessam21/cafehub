import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "./query-keys";
import {
  postBranches,
  postBranchesByBranchIdInventoryMovements,
  putBranchesByBranchId,
} from "../modules/branches.service";
import {
  postMenuCategories,
  postMenuImports,
  postMenuProducts,
  postMenuProductsByIdDeactivate,
  postMenuProductsByIdReactivate,
  putMenuProductsById,
} from "../modules/menu.service";
import {
  postBillsByBillIdClose,
  postBillsByBillIdPaymentsCash,
  postOrdersAssisted,
  postOrdersByOrderIdAccept,
  postOrdersByOrderIdReject,
  postPaymentsByPaymentIdConfirm,
  postPaymentsByPaymentIdReject,
  postRefundRequestsByRefundRequestIdStatus,
} from "../modules/orders.service";
import {
  postInventory,
  postInventoryBranchesByBranchIdBatches,
  putInventoryById,
} from "../modules/inventory.service";
import {
  postStaff,
  postStaffByStaffIdDeactivate,
  postStaffByStaffIdReactivate,
  putStaffByStaffId,
} from "../modules/staff.service";
import { postAttendanceScan } from "../modules/attendance.service";
import { postGuestMutes, postGuestMutesByMuteIdLift } from "../modules/guest.service";
import type {
  AttendanceScanRequest,
  ChangeRefundRequestStatusRequest,
  CloseBillRequest,
  ConfirmCashPaymentRequest,
  ConfirmPaymentRequest,
  CreateBranchRequest,
  CreateInventoryItemRequest,
  CreateMenuCategoryRequest,
  CreateProductRequest,
  CreateStaffRequest,
  MuteGuestDeviceRequest,
  ProductLifecycleRequest,
  ReceiveStockRequest,
  RecordStockMovementRequest,
  RejectOrderRequest,
  RejectPaymentRequest,
  SubmitAssistedOrderRequest,
  UpdateBranchRequest,
  UpdateInventoryItemRequest,
  UpdateProductRequest,
  UpdateStaffRequest,
} from "../contracts/swagger.types";

// ─── Branches ─────────────────────────────────────────────────────────────────

export function useCreateBranchMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateBranchRequest) => postBranches(slug, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "branches") });
    },
  });
}

export function useUpdateBranchMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ branchId, body }: { branchId: string; body: UpdateBranchRequest }) =>
      putBranchesByBranchId(slug, branchId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "branches") });
    },
  });
}

// ─── Menu & Imports ───────────────────────────────────────────────────────────

export function useCreateCategoryMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateMenuCategoryRequest) => postMenuCategories(slug, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "categories") });
    },
  });
}

export function useCreateProductMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateProductRequest) => postMenuProducts(slug, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "products") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "categories") });
    },
  });
}

export function useUpdateProductMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateProductRequest }) =>
      putMenuProductsById(slug, id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "products") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "categories") });
    },
  });
}

export function useDeactivateProductMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: ProductLifecycleRequest }) =>
      postMenuProductsByIdDeactivate(slug, id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "products") });
    },
  });
}

export function useReactivateProductMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: ProductLifecycleRequest }) =>
      postMenuProductsByIdReactivate(slug, id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "products") });
    },
  });
}

export function useUploadMenuImportMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (formData: FormData) => postMenuImports(slug, formData),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "menu-imports") });
    },
  });
}

// ─── Orders Lifecycle (Owner & Staff) ─────────────────────────────────────────

export function useAcceptOrderMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => postOrdersByOrderIdAccept(slug, orderId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "orders") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "bills") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard-leakage") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "insights") });
    },
  });
}

export function useRejectOrderMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, body }: { orderId: string; body: RejectOrderRequest }) =>
      postOrdersByOrderIdReject(slug, orderId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "orders") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "bills") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard-leakage") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "insights") });
    },
  });
}

export function useCreateAssistedOrderMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: SubmitAssistedOrderRequest) => postOrdersAssisted(slug, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "orders") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "bills") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard-leakage") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "insights") });
    },
  });
}

// ─── Bills, Payments & Refunds ────────────────────────────────────────────────

export function useRecordCashPaymentMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ billId, body }: { billId: string; body: ConfirmCashPaymentRequest }) =>
      postBillsByBillIdPaymentsCash(slug, billId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "bills") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "payments") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard-leakage") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "insights") });
    },
  });
}

export function useCloseBillMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ billId, body }: { billId: string; body: CloseBillRequest }) =>
      postBillsByBillIdClose(slug, billId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "bills") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "orders") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard-leakage") });
    },
  });
}

export function useConfirmPaymentMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ paymentId, body }: { paymentId: string; body: ConfirmPaymentRequest }) =>
      postPaymentsByPaymentIdConfirm(slug, paymentId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "payments") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "bills") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard-leakage") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "insights") });
    },
  });
}

export function useRejectPaymentMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ paymentId, body }: { paymentId: string; body: RejectPaymentRequest }) =>
      postPaymentsByPaymentIdReject(slug, paymentId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "payments") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "bills") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard-leakage") });
    },
  });
}

export function useChangeRefundStatusMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ refundRequestId, body }: { refundRequestId: string; body: ChangeRefundRequestStatusRequest }) =>
      postRefundRequestsByRefundRequestIdStatus(slug, refundRequestId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "payments") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "bills") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard-leakage") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "insights") });
    },
  });
}

// ─── Inventory ────────────────────────────────────────────────────────────────

export function useCreateInventoryItemMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateInventoryItemRequest) => postInventory(slug, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "inventory") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "inventory-stock") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "inventory-alerts") });
    },
  });
}

export function useUpdateInventoryItemMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateInventoryItemRequest }) =>
      putInventoryById(slug, id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "inventory") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "inventory-stock") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "inventory-alerts") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "insights") });
    },
  });
}

export function useReceiveInventoryBatchMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ branchId, body }: { branchId: string; body: ReceiveStockRequest }) =>
      postInventoryBranchesByBranchIdBatches(slug, branchId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "inventory") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "inventory-stock") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "inventory-alerts") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "inventory-movements") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard-leakage") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "insights") });
    },
  });
}

export function useRecordStockMovementMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ branchId, body }: { branchId: string; body: RecordStockMovementRequest }) =>
      postBranchesByBranchIdInventoryMovements(slug, branchId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "inventory") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "inventory-stock") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "inventory-alerts") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "inventory-movements") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "dashboard-leakage") });
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "insights") });
    },
  });
}

// ─── Staff ────────────────────────────────────────────────────────────────────

export function useCreateStaffMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateStaffRequest) => postStaff(slug, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "staff") });
    },
  });
}

export function useUpdateStaffMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ staffId, body }: { staffId: string; body: UpdateStaffRequest }) =>
      putStaffByStaffId(slug, staffId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "staff") });
    },
  });
}

export function useDeactivateStaffMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (staffId: string) => postStaffByStaffIdDeactivate(slug, staffId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "staff") });
    },
  });
}

export function useReactivateStaffMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (staffId: string) => postStaffByStaffIdReactivate(slug, staffId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "staff") });
    },
  });
}

// ─── Attendance ───────────────────────────────────────────────────────────────

export function useAttendanceScanMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: AttendanceScanRequest) => postAttendanceScan(slug, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "attendance") });
    },
  });
}

// ─── Guest Mutes (Tenant-authenticated moderation) ───────────────────────────

export function useCreateGuestMuteMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: MuteGuestDeviceRequest) => postGuestMutes(slug, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "guest-mutes") });
    },
  });
}

export function useLiftGuestMuteMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (muteId: string) => postGuestMutesByMuteIdLift(slug, muteId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tenant.domain(slug, "guest-mutes") });
    },
  });
}
