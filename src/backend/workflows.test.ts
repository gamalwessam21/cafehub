import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearTokenSession, setTokenSession } from "./auth/token-storage";
import { getGuestQrByCodeMenu, postGuestOrders } from "./modules/guest.service";
import { getBills, getOrders, postBillsByBillIdPaymentsCash, postOrdersByOrderIdAccept, postRefundRequestsByRefundRequestIdStatus } from "./modules/orders.service";
import { postMenuCategories, postMenuProducts, postMenuProductsByIdDeactivate } from "./modules/menu.service";
import { postBranchesByBranchIdInventoryMovements } from "./modules/branches.service";
import { getAttendance, postAttendanceScan } from "./modules/attendance.service";
import { postOnboardingRequests } from "./modules/onboarding.service";
import { getAdminOnboardingRequests, postAdminOnboardingRequestsByIdApprove } from "./modules/admin.service";

const FUTURE = new Date(Date.now() + 60 * 60 * 1000).toISOString();

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("Phase 6 — Cross-Role Business Workflows (mocked HTTP)", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    clearTokenSession("admin");
    clearTokenSession("tenant");
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("Workflow A: Guest -> Staff -> Owner order lifecycle with strict auth scoping", async () => {
    const calls: { url: string; auth: string | null }[] = [];
    globalThis.fetch = vi.fn(async (url: string, init?: RequestInit) => {
      const headers = init?.headers as Headers;
      calls.push({ url, auth: headers.get("Authorization") });
      if (url.includes("/guest/qr/qr1/menu")) return jsonResponse({ items: [] });
      if (url.includes("/guest/orders")) return jsonResponse({ orderNumber: 101, publicReference: "ref-101", status: "Pending", totalAmount: 90, responseDeadline: FUTURE });
      if (url.endsWith("/orders")) return jsonResponse({ items: [{ id: "ord-1", orderNumber: 101, status: "Pending" }] });
      if (url.includes("/orders/ord-1/accept")) return jsonResponse({ orderId: "ord-1", orderNumber: 101, status: "Accepted", respondedAt: FUTURE });
      if (url.endsWith("/bills")) return jsonResponse({ items: [{ id: "bill-1" }] });
      return jsonResponse({});
    }) as unknown as typeof fetch;

    setTokenSession("tenant", {
      accessToken: "staff-tok",
      accessTokenExpiresAt: FUTURE,
      refreshToken: "staff-ref",
      refreshTokenExpiresAt: FUTURE,
      tenantSlug: "rawaq-cafe",
    });

    await getGuestQrByCodeMenu("rawaq-cafe", "qr1");
    const created = await postGuestOrders("rawaq-cafe", {} as never);
    expect(created.publicReference).toBe("ref-101");

    await getOrders("rawaq-cafe");
    const accepted = await postOrdersByOrderIdAccept("rawaq-cafe", "ord-1");
    expect(accepted.status).toBe("Accepted");
    await getBills("rawaq-cafe");

    // Public Guest calls never send the tenant Bearer token; Staff/Owner calls do.
    expect(calls[0].auth).toBeNull();
    expect(calls[1].auth).toBeNull();
    expect(calls[2].auth).toBe("Bearer staff-tok");
    expect(calls[3].auth).toBe("Bearer staff-tok");
    expect(calls[4].auth).toBe("Bearer staff-tok");
  });

  it("Workflow B: Owner menu management -> Guest menu retrieval", async () => {
    setTokenSession("tenant", {
      accessToken: "owner-tok",
      accessTokenExpiresAt: FUTURE,
      refreshToken: "owner-ref",
      refreshTokenExpiresAt: FUTURE,
      tenantSlug: "rawaq-cafe",
    });
    const mockFetch = vi.fn().mockImplementation(async (url: string) => {
      if (url.includes("/menu/categories")) return jsonResponse({ id: "cat-1", name: "Coffee" }, 201);
      if (url.includes("/deactivate")) return jsonResponse({ id: "prod-1", status: "Inactive" });
      if (url.includes("/menu/products")) return jsonResponse({ id: "prod-1", name: "V60", status: "Active" }, 201);
      return jsonResponse({ items: [{ id: "prod-1", name: "V60" }] });
    });
    globalThis.fetch = mockFetch as unknown as typeof fetch;

    await postMenuCategories("rawaq-cafe", {} as never);
    await postMenuProducts("rawaq-cafe", {} as never);
    await postMenuProductsByIdDeactivate("rawaq-cafe", "prod-1", {} as never);
    await getGuestQrByCodeMenu("rawaq-cafe", "qr1");

    expect(mockFetch).toHaveBeenCalledTimes(4);
  });

  it("Workflow C: Owner records inventory movement", async () => {
    setTokenSession("tenant", {
      accessToken: "owner-tok",
      accessTokenExpiresAt: FUTURE,
      refreshToken: "owner-ref",
      refreshTokenExpiresAt: FUTURE,
      tenantSlug: "rawaq-cafe",
    });
    globalThis.fetch = vi.fn().mockResolvedValue(jsonResponse([{ id: "mov-1" }])) as unknown as typeof fetch;

    const res = await postBranchesByBranchIdInventoryMovements("rawaq-cafe", "br-1", {} as never);
    expect(res).toHaveLength(1);
  });

  it("Workflow D: Staff attendance scan -> Owner views history", async () => {
    setTokenSession("tenant", {
      accessToken: "staff-tok",
      accessTokenExpiresAt: FUTURE,
      refreshToken: "staff-ref",
      refreshTokenExpiresAt: FUTURE,
      tenantSlug: "rawaq-cafe",
    });
    globalThis.fetch = vi.fn(async (url: string) =>
      url.includes("/scan") ? jsonResponse({ recorded: true }) : jsonResponse({ items: [{ id: "att-1" }] }),
    ) as unknown as typeof fetch;

    await postAttendanceScan("rawaq-cafe", {} as never);
    const history = await getAttendance("rawaq-cafe");
    expect(history.items).toHaveLength(1);
  });

  it("Workflow E: Cash payment recording and refund status update", async () => {
    setTokenSession("tenant", {
      accessToken: "staff-tok",
      accessTokenExpiresAt: FUTURE,
      refreshToken: "staff-ref",
      refreshTokenExpiresAt: FUTURE,
      tenantSlug: "rawaq-cafe",
    });
    globalThis.fetch = vi.fn(async (url: string) =>
      url.includes("payments/cash") ? jsonResponse({ paymentId: "pay-1" }) : jsonResponse({ status: "Approved" }),
    ) as unknown as typeof fetch;

    const pay = await postBillsByBillIdPaymentsCash("rawaq-cafe", "bill-1", {} as never);
    expect(pay).toMatchObject({ paymentId: "pay-1" });
    const refund = await postRefundRequestsByRefundRequestIdStatus("rawaq-cafe", "ref-1", {} as never);
    expect(refund).toMatchObject({ status: "Approved" });
  });

  it("Workflow F: Onboarding submission -> Admin lists & approves (isolated admin token)", async () => {
    const calls: { url: string; auth: string | null }[] = [];
    globalThis.fetch = vi.fn(async (url: string, init?: RequestInit) => {
      const headers = init?.headers as Headers;
      calls.push({ url, auth: headers.get("Authorization") });
      if (url.endsWith("/onboarding/requests")) return jsonResponse({ requestId: "req-1", isDuplicate: false });
      if (url.endsWith("/admin/onboarding-requests")) return jsonResponse({ items: [{ requestId: "req-1" }] });
      return jsonResponse({ requestId: "req-1", tenantId: "ten-1", state: "Approved" });
    }) as unknown as typeof fetch;

    setTokenSession("admin", {
      accessToken: "admin-tok",
      accessTokenExpiresAt: FUTURE,
      refreshToken: "admin-ref",
      refreshTokenExpiresAt: FUTURE,
    });

    await postOnboardingRequests({} as never);
    await getAdminOnboardingRequests();
    const approved = await postAdminOnboardingRequestsByIdApprove("req-1");

    expect(approved.state).toBe("Approved");
    expect(calls[0].auth).toBeNull();
    expect(calls[1].auth).toBe("Bearer admin-tok");
    expect(calls[2].auth).toBe("Bearer admin-tok");
  });
});
