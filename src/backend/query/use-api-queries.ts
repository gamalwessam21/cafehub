import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { resolveDomainSource } from "../config/data-source.config";
import { queryKeys } from "./query-keys";
import {
  getAdminMe,
  getAdminNotifications,
  getAdminOnboardingRequests,
  getAdminOnboardingRequestsById,
  getAdminPlans,
  getAdminTenantsByTenantIdSubscription,
  getAdminTenantsByTenantIdSubscriptionHistory,
  postAdminOnboardingRequestsByIdApprove,
  postAdminOnboardingRequestsByIdReject,
} from "../modules/admin.service";
import { getOnboardingRequestsByIdStatus } from "../modules/onboarding.service";
import { getMe } from "../modules/tenant-auth.service";
import { getCafeProfile, getDashboard, getDashboardLeakage, getInsights, getSubscription, getSubscriptionHistory } from "../modules/tenant-profile.service";
import { getBranches } from "../modules/branches.service";
import { getOrders, getOrdersByOrderId, getBills, getBillsByBillId, getBillsByBillIdReceipt, getPayments } from "../modules/orders.service";
import { getMenuProducts, getMenuCategories, getMenuImports } from "../modules/menu.service";
import { getBranchesByBranchIdTables } from "../modules/tables.service";
import { getInventory, getInventoryAlerts, getInventoryMovements, getInventoryStock } from "../modules/inventory.service";
import { getStaff } from "../modules/staff.service";
import { getAttendance } from "../modules/attendance.service";
import { getWifiPackages } from "../modules/wifi.service";
import {
  getGuestQrByCode,
  getGuestQrByCodeMenu,
  getGuestQrByCodeBanners,
  getGuestWifiByCode,
  getGuestReceiptsByBillReference,
  getGuestOrdersByPublicReference,
  postGuestOrders,
} from "../modules/guest.service";
import type { RejectOnboardingRequestCommand, SubmitGuestOrderRequest } from "../contracts/swagger.types";

// ─── Admin Queries & Mutations ────────────────────────────────────────────────

export function useAdminOnboardingRequestsQuery(enabled = true) {
  const isApi = resolveDomainSource("admin") === "api";
  return useQuery({
    queryKey: queryKeys.admin.domain("onboarding-requests"),
    queryFn: ({ signal }) => getAdminOnboardingRequests(undefined, signal),
    enabled: isApi && enabled,
  });
}

export function useAdminOnboardingRequestDetailQuery(id: string, enabled = true) {
  const isApi = resolveDomainSource("admin") === "api";
  return useQuery({
    queryKey: queryKeys.admin.domain("onboarding-requests", id),
    queryFn: ({ signal }) => getAdminOnboardingRequestsById(id, signal),
    enabled: isApi && enabled && !!id,
  });
}

export function useAdminPlansQuery(enabled = true) {
  const isApi = resolveDomainSource("admin") === "api";
  return useQuery({
    queryKey: queryKeys.admin.domain("plans"),
    queryFn: ({ signal }) => getAdminPlans(undefined, signal),
    enabled: isApi && enabled,
  });
}

export function useAdminMeQuery(enabled = true) {
  const isApi = resolveDomainSource("admin") === "api";
  return useQuery({
    queryKey: queryKeys.admin.domain("me"),
    queryFn: ({ signal }) => getAdminMe(signal),
    enabled: isApi && enabled,
  });
}

export function useAdminNotificationsQuery(enabled = true) {
  const isApi = resolveDomainSource("admin") === "api";
  return useQuery({
    queryKey: queryKeys.admin.domain("notifications"),
    queryFn: ({ signal }) => getAdminNotifications(undefined, signal),
    enabled: isApi && enabled,
  });
}

export function useApproveOnboardingMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => postAdminOnboardingRequestsByIdApprove(id),
    onSuccess: (_res, id) => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.domain("onboarding-requests") });
      qc.invalidateQueries({ queryKey: queryKeys.admin.domain("onboarding-requests", id) });
    },
  });
}

export function useRejectOnboardingMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: RejectOnboardingRequestCommand }) =>
      postAdminOnboardingRequestsByIdReject(id, body),
    onSuccess: (_res, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.domain("onboarding-requests") });
      qc.invalidateQueries({ queryKey: queryKeys.admin.domain("onboarding-requests", id) });
    },
  });
}

// ─── Onboarding Public Query ──────────────────────────────────────────────────

export function useOnboardingStatusQuery(requestId: string, enabled = true) {
  const isApi = resolveDomainSource("onboarding") === "api";
  return useQuery({
    queryKey: queryKeys.public.domain("onboarding-status", requestId),
    queryFn: ({ signal }) => getOnboardingRequestsByIdStatus(requestId, signal),
    enabled: isApi && enabled && !!requestId,
  });
}

// ─── Tenant Queries (Owner & Staff) ───────────────────────────────────────────

export function useTenantMeQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("auth") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "me"),
    queryFn: ({ signal }) => getMe(slug!, signal),
    enabled: isApi && enabled && !!slug,
  });
}

export function useTenantDashboardQuery(
  slug: string | null,
  query?: { from?: string; to?: string; branchId?: string },
  enabled = true,
) {
  const isApi = resolveDomainSource("owner") === "api";
  const from = query?.from;
  const to = query?.to;
  const branchId = query?.branchId;
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "dashboard", from ?? "", to ?? "", branchId ?? "all"),
    queryFn: ({ signal }) => getDashboard(slug!, { from, to, ...(branchId ? { branchId } : {}) }, signal),
    enabled: isApi && enabled && !!slug && Boolean(from) && Boolean(to),
  });
}

export function useTenantDashboardLeakageQuery(
  slug: string | null,
  query?: { from?: string; to?: string; branchId?: string },
  enabled = true,
) {
  const isApi = resolveDomainSource("owner") === "api";
  const from = query?.from;
  const to = query?.to;
  const branchId = query?.branchId;
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "dashboard-leakage", from ?? "", to ?? "", branchId ?? "all"),
    queryFn: ({ signal }) => getDashboardLeakage(slug!, { from, to, ...(branchId ? { branchId } : {}) }, signal),
    enabled: isApi && enabled && !!slug && Boolean(from) && Boolean(to),
  });
}

export function useTenantBranchesQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api" || resolveDomainSource("staff") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "branches"),
    queryFn: ({ signal }) => getBranches(slug!, undefined, signal),
    enabled: isApi && enabled && !!slug,
  });
}

export function useTenantOrdersQuery(
  slug: string | null,
  query?: { BranchId?: string; Status?: string; Page?: number; PageSize?: number },
  enabled = true,
) {
  const isApi = resolveDomainSource("owner") === "api" || resolveDomainSource("staff") === "api";
  const branchId = query?.BranchId?.trim() || "";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "orders", branchId, query?.Status ?? "all", query?.Page ?? 1, query?.PageSize ?? 50),
    queryFn: ({ signal }) =>
      getOrders(
        slug!,
        {
          BranchId: branchId,
          ...(query?.Status ? { Status: query.Status } : {}),
          ...(query?.Page != null ? { Page: query.Page } : {}),
          ...(query?.PageSize != null ? { PageSize: query.PageSize } : {}),
        },
        signal,
      ),
    enabled: isApi && enabled && !!slug && branchId.length > 0,
  });
}

/**
 * Fetches orders across multiple authorized branches in parallel because live
 * `GET /t/{slug}/api/v1/orders` requires `BranchId` on every request.
 * Deduplicates by order `id` and reports any branches that failed to load.
 */
export function useTenantOrdersMultiBranchQuery(
  slug: string | null,
  branchIds: readonly string[],
  status?: string,
  enabled = true,
) {
  const isApi = resolveDomainSource("owner") === "api" || resolveDomainSource("staff") === "api";
  const normalizedIds = Array.from(new Set(branchIds.map((b) => b.trim()).filter(Boolean))).sort();
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "orders", "multi", normalizedIds.join(","), status ?? "all"),
    queryFn: async ({ signal }) => {
      const results = await Promise.allSettled(
        normalizedIds.map((BranchId) =>
          getOrders(slug!, { BranchId, ...(status ? { Status: status } : {}) }, signal),
        ),
      );
      const seen = new Map<string, Awaited<ReturnType<typeof getOrders>>["items"][number]>();
      const failedBranchIds: string[] = [];
      let firstError: unknown = null;
      results.forEach((res, idx) => {
        if (res.status === "fulfilled") {
          for (const item of res.value.items ?? []) {
            seen.set(item.id, item);
          }
        } else {
          failedBranchIds.push(normalizedIds[idx]);
          if (firstError === null) firstError = res.reason;
        }
      });
      if (failedBranchIds.length === normalizedIds.length && firstError !== null) {
        throw firstError;
      }
      const items = Array.from(seen.values()).sort((a, b) =>
        String(b.submittedAt ?? "").localeCompare(String(a.submittedAt ?? "")),
      );
      return { items, failedBranchIds, totalBranches: normalizedIds.length };
    },
    enabled: isApi && enabled && !!slug && normalizedIds.length > 0,
  });
}

export function useTenantProductsQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "products"),
    queryFn: ({ signal }) => getMenuProducts(slug!, undefined, signal),
    enabled: isApi && enabled && !!slug,
  });
}

export function useTenantCategoriesQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "categories"),
    queryFn: ({ signal }) => getMenuCategories(slug!, undefined, signal),
    enabled: isApi && enabled && !!slug,
  });
}

export function useTenantTablesQuery(slug: string | null, branchId: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "tables", branchId ?? ""),
    queryFn: ({ signal }) => getBranchesByBranchIdTables(slug!, branchId!, undefined, signal),
    enabled: isApi && enabled && !!slug && !!branchId,
  });
}

export function useTenantInventoryQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "inventory"),
    queryFn: ({ signal }) => getInventory(slug!, undefined, signal),
    enabled: isApi && enabled && !!slug,
  });
}

export function useTenantInventoryStockQuery(slug: string | null, branchId?: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  const br = branchId?.trim() || undefined;
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "inventory-stock", br ?? "all"),
    queryFn: ({ signal }) => getInventoryStock(slug!, br ? { BranchId: br } : undefined, signal),
    enabled: isApi && enabled && !!slug,
  });
}

export function useTenantInventoryAlertsQuery(slug: string | null, branchId?: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  const br = branchId?.trim() || undefined;
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "inventory-alerts", br ?? "all"),
    queryFn: ({ signal }) => getInventoryAlerts(slug!, br ? { BranchId: br } : undefined, signal),
    enabled: isApi && enabled && !!slug,
  });
}

export function useTenantInventoryMovementsQuery(slug: string | null, branchId?: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  const br = branchId?.trim() || undefined;
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "inventory-movements", br ?? "all"),
    queryFn: ({ signal }) => getInventoryMovements(slug!, br ? { BranchId: br } : undefined, signal),
    enabled: isApi && enabled && !!slug,
  });
}

export function useTenantStaffQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "staff"),
    queryFn: ({ signal }) => getStaff(slug!, undefined, signal),
    enabled: isApi && enabled && !!slug,
  });
}

export function useTenantOrderDetailQuery(slug: string | null, orderId: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api" || resolveDomainSource("staff") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "orders", "detail", orderId ?? ""),
    queryFn: ({ signal }) => getOrdersByOrderId(slug!, orderId!, signal),
    enabled: isApi && enabled && !!slug && !!orderId,
  });
}

export function useTenantBillsQuery(slug: string | null, branchId?: string | null, enabled = true) {
  const isApi = resolveDomainSource("staff") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "bills", branchId ?? ""),
    queryFn: ({ signal }) => getBills(slug!, { BranchId: branchId! }, signal),
    enabled: isApi && enabled && !!slug && Boolean(branchId),
  });
}

export function useTenantBillDetailQuery(slug: string | null, billId: string | null, enabled = true) {
  const isApi = resolveDomainSource("staff") === "api" || resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "bills", "detail", billId ?? ""),
    queryFn: ({ signal }) => getBillsByBillId(slug!, billId!, signal),
    enabled: isApi && enabled && !!slug && !!billId,
  });
}

export function useTenantBillReceiptQuery(slug: string | null, billId: string | null, enabled = true) {
  const isApi = resolveDomainSource("staff") === "api" || resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "bills", "receipt", billId ?? ""),
    queryFn: ({ signal }) => getBillsByBillIdReceipt(slug!, billId!, signal),
    enabled: isApi && enabled && !!slug && !!billId,
  });
}

export function useTenantPaymentsQuery(slug: string | null, branchId?: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "payments", branchId ?? ""),
    queryFn: ({ signal }) => getPayments(slug!, { BranchId: branchId! }, signal),
    enabled: isApi && enabled && !!slug && Boolean(branchId),
  });
}

export function useTenantPaymentsMultiBranchQuery(
  slug: string | null,
  branchIds: readonly string[],
  enabled = true,
) {
  const isApi = resolveDomainSource("owner") === "api";
  const normalizedIds = Array.from(new Set(branchIds.map((b) => b.trim()).filter(Boolean))).sort();
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "payments", "multi", normalizedIds.join(",")),
    queryFn: async ({ signal }) => {
      const results = await Promise.allSettled(
        normalizedIds.map(async (BranchId) => {
          const res = await getPayments(slug!, { BranchId }, signal);
          return (res.items ?? []).map((item) => ({ ...item, branchId: BranchId }));
        }),
      );
      const seen = new Map<string, Awaited<ReturnType<typeof getPayments>>["items"][number] & { branchId: string }>();
      const failedBranchIds: string[] = [];
      let firstError: unknown = null;
      results.forEach((res, idx) => {
        if (res.status === "fulfilled") {
          for (const item of res.value) seen.set(item.id, item);
        } else {
          failedBranchIds.push(normalizedIds[idx]);
          if (firstError === null) firstError = res.reason;
        }
      });
      if (failedBranchIds.length === normalizedIds.length && firstError !== null) {
        throw firstError;
      }
      const items = Array.from(seen.values()).sort((a, b) =>
        String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")),
      );
      return { items, failedBranchIds, totalBranches: normalizedIds.length };
    },
    enabled: isApi && enabled && !!slug && normalizedIds.length > 0,
  });
}

export function useTenantSubscriptionQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "subscription"),
    queryFn: ({ signal }) => getSubscription(slug!, signal),
    enabled: isApi && enabled && !!slug,
  });
}

export function useTenantSubscriptionHistoryQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "subscription-history"),
    queryFn: ({ signal }) => getSubscriptionHistory(slug!, { page: 1, pageSize: 20 }, signal),
    enabled: isApi && enabled && !!slug,
  });
}

export function useAdminTenantSubscriptionQuery(tenantId: string | null, enabled = true) {
  const isApi = resolveDomainSource("admin") === "api";
  return useQuery({
    queryKey: queryKeys.admin.domain("tenant-subscription", tenantId ?? ""),
    queryFn: ({ signal }) => getAdminTenantsByTenantIdSubscription(tenantId!, signal),
    enabled: isApi && enabled && !!tenantId,
  });
}

export function useAdminTenantSubscriptionHistoryQuery(tenantId: string | null, enabled = true) {
  const isApi = resolveDomainSource("admin") === "api";
  return useQuery({
    queryKey: queryKeys.admin.domain("tenant-subscription-history", tenantId ?? ""),
    queryFn: ({ signal }) => getAdminTenantsByTenantIdSubscriptionHistory(tenantId!, { page: 1, pageSize: 20 }, signal),
    enabled: isApi && enabled && !!tenantId,
  });
}

export function useTenantCafeProfileQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "cafe-profile"),
    queryFn: ({ signal }) => getCafeProfile(slug!, signal),
    enabled: isApi && enabled && !!slug,
  });
}

export function useTenantInsightsQuery(
  slug: string | null,
  query?: { from?: string; to?: string; branchId?: string },
  enabled = true,
) {
  const isApi = resolveDomainSource("owner") === "api";
  const from = query?.from;
  const to = query?.to;
  const branchId = query?.branchId;
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "insights", from ?? "", to ?? "", branchId ?? "all"),
    queryFn: ({ signal }) => getInsights(slug!, { from, to, ...(branchId ? { branchId } : {}) }, signal),
    enabled: isApi && enabled && !!slug && Boolean(from) && Boolean(to),
  });
}

export function useTenantMenuImportsQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "menu-imports"),
    queryFn: ({ signal }) => getMenuImports(slug!, undefined, signal),
    enabled: isApi && enabled && !!slug,
  });
}

export function useTenantWifiPackagesQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "wifi-packages"),
    queryFn: ({ signal }) => getWifiPackages(slug!, undefined, signal),
    enabled: isApi && enabled && !!slug,
  });
}

export function useTenantAttendanceQuery(slug: string | null, branchId?: string | null, enabled = true) {
  const isApi = resolveDomainSource("staff") === "api" || resolveDomainSource("owner") === "api";
  const normalizedBranchId = branchId?.trim() || "";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "attendance", normalizedBranchId),
    queryFn: ({ signal }) => getAttendance(slug!, { BranchId: normalizedBranchId }, signal),
    enabled: isApi && enabled && !!slug && normalizedBranchId.length > 0,
  });
}

// ─── Guest Public QR Queries & Mutations ──────────────────────────────────────

export function useGuestQrBannersQuery(slug: string | null, code: string, enabled = true) {
  const isApi = resolveDomainSource("guest") === "api";
  return useQuery({
    queryKey: queryKeys.public.domain("guest-banners", slug ?? "", code),
    queryFn: ({ signal }) => getGuestQrByCodeBanners(slug!, code, signal),
    enabled: isApi && enabled && !!slug && !!code,
  });
}

export function useGuestWifiQuery(slug: string | null, code: string, enabled = true) {
  const isApi = resolveDomainSource("guest") === "api";
  return useQuery({
    queryKey: queryKeys.public.domain("guest-wifi", slug ?? "", code),
    queryFn: ({ signal }) => getGuestWifiByCode(slug!, code, signal),
    enabled: isApi && enabled && !!slug && !!code,
  });
}

export function useGuestReceiptQuery(slug: string | null, billReference: string | null, enabled = true) {
  const isApi = resolveDomainSource("guest") === "api";
  return useQuery({
    queryKey: queryKeys.public.domain("guest-receipt", slug ?? "", billReference ?? ""),
    queryFn: ({ signal }) => getGuestReceiptsByBillReference(slug!, billReference!, signal),
    enabled: isApi && enabled && !!slug && !!billReference,
  });
}

export function useGuestQrContextQuery(slug: string | null, code: string, enabled = true) {
  const isApi = resolveDomainSource("guest") === "api";
  return useQuery({
    queryKey: queryKeys.public.domain("guest-qr-context", slug ?? "", code),
    queryFn: ({ signal }) => getGuestQrByCode(slug!, code, signal),
    enabled: isApi && enabled && !!slug && !!code,
  });
}

export function useGuestQrMenuQuery(slug: string | null, code: string, enabled = true) {
  const isApi = resolveDomainSource("guest") === "api";
  return useQuery({
    queryKey: queryKeys.public.domain("guest-menu", slug ?? "", code),
    queryFn: ({ signal }) => getGuestQrByCodeMenu(slug!, code, undefined, signal),
    enabled: isApi && enabled && !!slug && !!code,
  });
}

export function useGuestOrderDetailQuery(slug: string | null, publicReference: string, enabled = true) {
  const isApi = resolveDomainSource("guest") === "api";
  return useQuery({
    queryKey: queryKeys.public.domain("guest-order", slug ?? "", publicReference),
    queryFn: ({ signal }) => getGuestOrdersByPublicReference(slug!, publicReference, signal),
    enabled: isApi && enabled && !!slug && !!publicReference,
  });
}

export function useGuestCreateOrderMutation(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: SubmitGuestOrderRequest) => postGuestOrders(slug, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.public.domain("guest-menu", slug) });
    },
  });
}
