import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearTokenSession, setTokenSession } from "./auth/token-storage";
import {
  formatApiDate,
  hasTenantPermission,
  isOwnerPortalUser,
  resolveOptionalBranchId,
  resolveRequiredBranchId,
  toApiDateRange,
} from "./tenant/branch-context";
import { ApiError } from "./errors/api-error";
import { shouldRetryQuery } from "../router";
import { postOnboardingRequestsByIdPayments } from "./modules/onboarding.service";
import { getDashboard, getDashboardLeakage, getInsights } from "./modules/tenant-profile.service";
import { getBills, getPayments, postBillsByBillIdPaymentsCash, postOrdersAssisted } from "./modules/orders.service";
import { postBranchesByBranchIdInventoryMovements } from "./modules/branches.service";
import { postInventoryBranchesByBranchIdBatches } from "./modules/inventory.service";
import { postMenuImportsByIdApply } from "./modules/menu.service";
import {
  postGuestBillsByBillReferencePaymentProofs,
  postGuestBillsByBillReferenceRefundRequests,
  postGuestOrders,
  postGuestWifiByCodeOrders,
} from "./modules/guest.service";
import { adaptApiOrderFeedItem } from "./adapters/domain-adapters";

const FUTURE = new Date(Date.now() + 60 * 60 * 1000).toISOString();

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("Swagger 3.1.1 compliance & data mapping", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    clearTokenSession("admin");
    clearTokenSession("tenant");
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("formats local calendar YYYY-MM-DD dates and converts date ranges accurately", () => {
    const d1 = new Date(2026, 11, 5, 23, 59, 59);
    const d2 = new Date(2026, 11, 12, 0, 15, 0);
    expect(formatApiDate(d1)).toBe("2026-12-05");
    expect(toApiDateRange({ from: d1.getTime(), to: d2.getTime() })).toEqual({
      from: "2026-12-05",
      to: "2026-12-12",
    });
  });

  it("resolves optional and required branch IDs consistently", () => {
    const branches = [{ id: "b-1" }, { id: "b-2" }];
    expect(resolveOptionalBranchId("all", branches)).toBeUndefined();
    expect(resolveOptionalBranchId("b-2", branches)).toBe("b-2");
    expect(resolveOptionalBranchId("missing", branches)).toBeUndefined();

    expect(resolveRequiredBranchId("all", branches)).toBe("b-1");
    expect(resolveRequiredBranchId("b-2", branches)).toBe("b-2");
    expect(resolveRequiredBranchId("missing", branches)).toBe("b-1");
    expect(resolveRequiredBranchId("all", [])).toBeUndefined();
  });

  it("sends required Idempotency-Key header on POST /api/v1/onboarding/requests/{id}/payments", async () => {
    const seenHeaders: string[] = [];
    globalThis.fetch = vi.fn(async (_url: string, init?: RequestInit) => {
      const headers = init?.headers as Headers;
      seenHeaders.push(headers.get("Idempotency-Key") ?? "");
      return jsonResponse({ requestId: "req-1", paymentId: "pay-1", status: "Succeeded" });
    }) as unknown as typeof fetch;

    await postOnboardingRequestsByIdPayments("req-1", "idem-fixed-123");
    expect(seenHeaders[0]).toBe("idem-fixed-123");

    await postOnboardingRequestsByIdPayments("req-1");
    expect(seenHeaders[1].length).toBeGreaterThan(0);
  });

  it("sends from, to, and optional branchId on dashboard, leakage, and insights endpoints", async () => {
    setTokenSession("tenant", {
      accessToken: "tok-owner",
      accessTokenExpiresAt: FUTURE,
      refreshToken: "refresh-tok",
      refreshTokenExpiresAt: FUTURE,
      tenantSlug: "roast",
    });
    const urls: string[] = [];
    globalThis.fetch = vi.fn(async (url: string) => {
      urls.push(url);
      return jsonResponse({});
    }) as unknown as typeof fetch;

    await getDashboard("roast", { from: "2026-12-01", to: "2026-12-07", branchId: "b-1" });
    await getDashboardLeakage("roast", { from: "2026-12-01", to: "2026-12-07" });
    await getInsights("roast", { from: "2026-12-01", to: "2026-12-07", branchId: "b-2" });

    expect(urls[0]).toContain("/t/roast/api/v1/dashboard?");
    expect(urls[0]).toContain("from=2026-12-01");
    expect(urls[0]).toContain("to=2026-12-07");
    expect(urls[0]).toContain("branchId=b-1");

    expect(urls[1]).toContain("/t/roast/api/v1/dashboard/leakage?");
    expect(urls[1]).toContain("from=2026-12-01");
    expect(urls[1]).toContain("to=2026-12-07");
    expect(urls[1]).not.toContain("branchId=");

    expect(urls[2]).toContain("/t/roast/api/v1/insights?");
    expect(urls[2]).toContain("branchId=b-2");
  });

  it("sends required BranchId query parameter on payments and bills endpoints", async () => {
    setTokenSession("tenant", {
      accessToken: "tok-owner",
      accessTokenExpiresAt: FUTURE,
      refreshToken: "refresh-tok",
      refreshTokenExpiresAt: FUTURE,
      tenantSlug: "roast",
    });
    const urls: string[] = [];
    globalThis.fetch = vi.fn(async (url: string) => {
      urls.push(url);
      return jsonResponse({ items: [] });
    }) as unknown as typeof fetch;

    await getPayments("roast", { BranchId: "branch-9" });
    await getBills("roast", { BranchId: "branch-9" });

    expect(urls[0]).toContain("/t/roast/api/v1/payments?BranchId=branch-9");
    expect(urls[1]).toContain("/t/roast/api/v1/bills?BranchId=branch-9");
  });

  it("maps OrderFeedItem totalAmount and item lines in adaptApiOrderFeedItem", () => {
    const adapted = adaptApiOrderFeedItem({
      id: "ord-10",
      orderNumber: 42,
      tableNumber: 7,
      serviceType: "DineIn",
      status: "Pending",
      guestDisplayName: "Nour",
      submittedAt: "2026-12-20T01:00:00Z",
      responseDeadline: "2026-12-20T01:05:00Z",
      updatedAt: "2026-12-20T01:00:00Z",
      totalAmount: 185,
      items: [
        {
          productName: "Flat White",
          sizeName: "Regular",
          quantity: 2,
          stationName: "Bar",
          addonNames: ["Oat Milk"],
        },
        {
          productName: "Croissant",
          sizeName: "Standard",
          quantity: 1,
          stationName: "Kitchen",
          addonNames: [],
        },
      ],
    });

    expect(adapted.number).toBe("42");
    expect(adapted.tableNumber).toBe("7");
    expect(adapted.totalAmount).toBe(185);
    expect(adapted.items).toHaveLength(2);
    expect(adapted.items[0]).toEqual({
      productName: "Flat White",
      sizeName: "Regular",
      quantity: 2,
      addonNames: ["Oat Milk"],
    });
  });

  it("sends required Idempotency-Key header on all 9 live tenant/guest mutation endpoints", async () => {
    setTokenSession("tenant", {
      accessToken: "tok-owner",
      accessTokenExpiresAt: FUTURE,
      refreshToken: "refresh-tok",
      refreshTokenExpiresAt: FUTURE,
      tenantSlug: "roast",
    });
    const recorded: { url: string; key: string | null }[] = [];
    globalThis.fetch = vi.fn(async (url: string, init?: RequestInit) => {
      const headers = init?.headers as Headers;
      recorded.push({ url, key: headers.get("Idempotency-Key") });
      return jsonResponse({});
    }) as unknown as typeof fetch;

    await postBillsByBillIdPaymentsCash("roast", "bill-1", { amount: 50, orderId: null });
    await postOrdersAssisted("roast", {} as never);
    await postBranchesByBranchIdInventoryMovements("roast", "br-1", {} as never);
    await postInventoryBranchesByBranchIdBatches("roast", "br-1", {} as never);
    await postMenuImportsByIdApply("roast", "imp-1");
    await postGuestOrders("roast", {} as never);
    await postGuestWifiByCodeOrders("roast", "qr-1", {} as never);
    await postGuestBillsByBillReferencePaymentProofs("roast", "ref-1", {});
    await postGuestBillsByBillReferenceRefundRequests("roast", "ref-1", new FormData());

    expect(recorded).toHaveLength(9);
    for (const entry of recorded) {
      expect(entry.key, `Missing Idempotency-Key on ${entry.url}`).toBeTruthy();
    }
  });

  it("enforces exact role and permission checks for Owner, Manager, and Staff", () => {
    expect(isOwnerPortalUser({ userKind: "Owner", roles: ["Owner"] })).toBe(true);
    expect(isOwnerPortalUser({ userKind: "Staff", roles: ["Manager"] })).toBe(true);
    expect(isOwnerPortalUser({ userKind: "Staff", roles: ["Captain"] })).toBe(false);
    expect(isOwnerPortalUser({ userKind: "Staff", roles: ["Cashier"] })).toBe(false);
    expect(isOwnerPortalUser({ userKind: "Staff", roles: ["Barista"] })).toBe(false);
    expect(isOwnerPortalUser({ userKind: "Staff", roles: ["Head of Barista"] })).toBe(false);

    const manager = {
      userKind: "Staff",
      roles: ["Manager"],
      effectivePermissions: ["orders.view", "insights.view", "bills.view"],
    };
    expect(hasTenantPermission(manager, "insights.view")).toBe(true);
    expect(hasTenantPermission(manager, "branches.read")).toBe(false);
    expect(hasTenantPermission(manager, "subscription.manage")).toBe(false);

    const qamarBarista = {
      userKind: "Staff",
      roles: ["Barista"],
      effectivePermissions: ["orders.decide", "orders.misses.view", "orders.view", "stations.manage"],
    };
    expect(hasTenantPermission(qamarBarista, "attendance.view")).toBe(false);
    expect(hasTenantPermission(qamarBarista, "bills.view")).toBe(false);
  });

  it("does not retry client-side 4xx ApiErrors in TanStack Query", () => {
    expect(shouldRetryQuery(0, new ApiError({ code: "NOT_FOUND", message: "missing", status: 404 }))).toBe(false);
    expect(shouldRetryQuery(0, new ApiError({ code: "FORBIDDEN", message: "denied", status: 403 }))).toBe(false);
    expect(shouldRetryQuery(0, new ApiError({ code: "VALIDATION_ERROR", message: "invalid", status: 400 }))).toBe(false);
    expect(shouldRetryQuery(0, new ApiError({ code: "SERVER_ERROR", message: "boom", status: 500 }))).toBe(true);
    expect(shouldRetryQuery(2, new ApiError({ code: "SERVER_ERROR", message: "boom", status: 500 }))).toBe(false);
  });
});
