import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { resolveDomainSource } from "../config/data-source.config";
import { queryKeys } from "./query-keys";
import {
  getAdminMe,
  getAdminNotifications,
  getAdminOnboardingRequests,
  getAdminOnboardingRequestsById,
  getAdminPlans,
  postAdminOnboardingRequestsByIdApprove,
  postAdminOnboardingRequestsByIdReject,
} from "../modules/admin.service";
import { getOnboardingRequestsByIdStatus } from "../modules/onboarding.service";
import { getMe } from "../modules/tenant-auth.service";
import { getCafeProfile, getDashboard, getInsights, getSubscription } from "../modules/tenant-profile.service";
import { getBranches } from "../modules/branches.service";
import { getOrders, getBills, getPayments } from "../modules/orders.service";
import { getMenuProducts, getMenuCategories, getMenuImports } from "../modules/menu.service";
import { getBranchesByBranchIdTables } from "../modules/tables.service";
import { getInventory } from "../modules/inventory.service";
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

export function useTenantDashboardQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "dashboard"),
    queryFn: ({ signal }) => getDashboard(slug!, undefined, signal),
    enabled: isApi && enabled && !!slug,
  });
}

export function useTenantBranchesQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "branches"),
    queryFn: ({ signal }) => getBranches(slug!, undefined, signal),
    enabled: isApi && enabled && !!slug,
  });
}

export function useTenantOrdersQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api" || resolveDomainSource("staff") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "orders"),
    queryFn: ({ signal }) => getOrders(slug!, undefined, signal),
    enabled: isApi && enabled && !!slug,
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

export function useTenantStaffQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "staff"),
    queryFn: ({ signal }) => getStaff(slug!, undefined, signal),
    enabled: isApi && enabled && !!slug,
  });
}

export function useTenantBillsQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("staff") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "bills"),
    queryFn: ({ signal }) => getBills(slug!, undefined, signal),
    enabled: isApi && enabled && !!slug,
  });
}

export function useTenantPaymentsQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "payments"),
    queryFn: ({ signal }) => getPayments(slug!, undefined, signal),
    enabled: isApi && enabled && !!slug,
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

export function useTenantCafeProfileQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "cafe-profile"),
    queryFn: ({ signal }) => getCafeProfile(slug!, signal),
    enabled: isApi && enabled && !!slug,
  });
}

export function useTenantInsightsQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "insights"),
    queryFn: ({ signal }) => getInsights(slug!, undefined, signal),
    enabled: isApi && enabled && !!slug,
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

export function useTenantAttendanceQuery(slug: string | null, enabled = true) {
  const isApi = resolveDomainSource("staff") === "api" || resolveDomainSource("owner") === "api";
  return useQuery({
    queryKey: queryKeys.tenant.domain(slug ?? "", "attendance"),
    queryFn: ({ signal }) => getAttendance(slug!, undefined, signal),
    enabled: isApi && enabled && !!slug,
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
