import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { normalizeBaseUrl, parseDataSourceMode, parseTimeoutMs } from "./config/environment";
import {
  resolveDomainSource,
  setHybridSourcePolicy,
  setRuntimeDataSourceMode,
} from "./config/data-source.config";
import { ApiError, classifyHttpStatus, parseErrorResponse } from "./errors/api-error";
import { buildTenantPath, isValidTenantSlug } from "./tenant/tenant-context";
import {
  clearTokenSession,
  getTokenSession,
  isAccessTokenExpired,
  setTokenSession,
} from "./auth/token-storage";
import { apiClient, buildQueryString, resolveRequestUrl } from "./client/api-client";
import { queryKeys } from "./query/query-keys";
import {
  adaptApiGuestOrder,
  adaptApiGuestProduct,
  adaptApiOnboardingItem,
  adaptApiOrderFeedItem,
  adaptApiPlan,
} from "./adapters/domain-adapters";

describe("backend/config", () => {
  afterEach(() => {
    setRuntimeDataSourceMode(null);
  });

  it("normalizes API base URLs and rejects invalid values", () => {
    expect(normalizeBaseUrl("https://cafehub-backend.runasp.net///")).toBe(
      "https://cafehub-backend.runasp.net",
    );
    expect(() => normalizeBaseUrl("")).toThrow();
    expect(() => normalizeBaseUrl("ftp://example.com")).toThrow();
    expect(() => normalizeBaseUrl("not-a-url")).toThrow();
  });

  it("parses valid data source modes, defaults to api, and enforces api in production", () => {
    expect(parseDataSourceMode(undefined, false)).toBe("api");
    expect(parseDataSourceMode("demo", false)).toBe("demo");
    expect(parseDataSourceMode("api", false)).toBe("api");
    expect(parseDataSourceMode("hybrid", false)).toBe("hybrid");
    expect(parseDataSourceMode("demo", true)).toBe("api");
    expect(parseDataSourceMode("hybrid", true)).toBe("api");
    expect(() => parseDataSourceMode("invalid", false)).toThrow();
  });

  it("validates timeout values", () => {
    expect(parseTimeoutMs(undefined)).toBe(30_000);
    expect(parseTimeoutMs("5000")).toBe(5000);
    expect(() => parseTimeoutMs("-1")).toThrow();
    expect(() => parseTimeoutMs("abc")).toThrow();
  });

  it("resolves domain sources deterministically in demo, api, and hybrid modes", () => {
    setRuntimeDataSourceMode("demo");
    expect(resolveDomainSource("admin")).toBe("demo");
    expect(resolveDomainSource("guest")).toBe("demo");

    setRuntimeDataSourceMode("api");
    expect(resolveDomainSource("admin")).toBe("api");
    expect(resolveDomainSource("guest")).toBe("api");

    setRuntimeDataSourceMode("hybrid");
    setHybridSourcePolicy({ admin: "api", guest: "demo" });
    expect(resolveDomainSource("admin")).toBe("api");
    expect(resolveDomainSource("guest")).toBe("demo");
  });
});

describe("backend/tenant", () => {
  it("validates tenant slugs and builds encoded tenant paths", () => {
    expect(isValidTenantSlug("rawaq-cafe")).toBe(true);
    expect(isValidTenantSlug("../admin")).toBe(false);
    expect(isValidTenantSlug("")).toBe(false);
    expect(buildTenantPath("/t/{slug}/api/v1/orders", "rawaq-cafe")).toBe(
      "/t/rawaq-cafe/api/v1/orders",
    );
    expect(() => buildTenantPath("/t/{slug}/api/v1/orders", "bad/slug")).toThrow(ApiError);
  });
});

describe("backend/auth token isolation", () => {
  beforeEach(() => {
    clearTokenSession("admin");
    clearTokenSession("tenant");
  });

  it("keeps admin and tenant sessions completely isolated", () => {
    const future = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    setTokenSession("admin", {
      accessToken: "admin-tok",
      accessTokenExpiresAt: future,
      refreshToken: "admin-ref",
      refreshTokenExpiresAt: future,
    });
    setTokenSession("tenant", {
      accessToken: "tenant-tok",
      accessTokenExpiresAt: future,
      refreshToken: "tenant-ref",
      refreshTokenExpiresAt: future,
      tenantSlug: "rawaq-cafe",
    });

    expect(getTokenSession("admin")?.accessToken).toBe("admin-tok");
    expect(getTokenSession("tenant")?.accessToken).toBe("tenant-tok");
    expect(isAccessTokenExpired(getTokenSession("admin")!)).toBe(false);

    clearTokenSession("admin");
    expect(getTokenSession("admin")).toBeNull();
    expect(getTokenSession("tenant")?.accessToken).toBe("tenant-tok");
  });
});

describe("backend/errors", () => {
  it("classifies HTTP statuses and parses ProblemDetails errors", async () => {
    expect(classifyHttpStatus(400)).toBe("VALIDATION_ERROR");
    expect(classifyHttpStatus(401)).toBe("UNAUTHORIZED");
    expect(classifyHttpStatus(403)).toBe("FORBIDDEN");
    expect(classifyHttpStatus(404)).toBe("NOT_FOUND");
    expect(classifyHttpStatus(409)).toBe("CONFLICT");
    expect(classifyHttpStatus(429)).toBe("RATE_LIMITED");
    expect(classifyHttpStatus(503)).toBe("SERVER_ERROR");

    const res = new Response(
      JSON.stringify({
        title: "Validation failed",
        detail: "Email is invalid.",
        traceId: "abc-123",
        errors: { email: ["Must be a valid email"] },
      }),
      { status: 400, headers: { "Content-Type": "application/problem+json" } },
    );
    const err = await parseErrorResponse(res);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.code).toBe("VALIDATION_ERROR");
    expect(err.traceId).toBe("abc-123");
    expect(err.fieldErrors?.email).toEqual(["Must be a valid email"]);
  });
});

describe("backend/client", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    clearTokenSession("admin");
    clearTokenSession("tenant");
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("builds URLs and query strings correctly", () => {
    expect(buildQueryString({ Page: 1, Search: "latte", Empty: "", Skip: undefined })).toBe(
      "?Page=1&Search=latte",
    );
    expect(resolveRequestUrl("/api/v1/admin/plans")).toBe(
      "https://cafehub-backend.runasp.net/api/v1/admin/plans",
    );
    expect(resolveRequestUrl("/t/{slug}/api/v1/orders", "rawaq-cafe", { Page: 2 })).toBe(
      "https://cafehub-backend.runasp.net/t/rawaq-cafe/api/v1/orders?Page=2",
    );
  });

  it("never sends an admin token to tenant endpoints", async () => {
    const future = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    setTokenSession("admin", {
      accessToken: "admin-secret",
      accessTokenExpiresAt: future,
      refreshToken: "admin-ref",
      refreshTokenExpiresAt: future,
    });

    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ items: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    globalThis.fetch = mockFetch as unknown as typeof fetch;

    await apiClient.get("/t/{slug}/api/v1/orders", { tenantSlug: "rawaq-cafe", authScope: "tenant" });
    const headers = mockFetch.mock.calls[0][1]?.headers as Headers;
    expect(headers.get("Authorization")).toBeNull();
  });

  it("omits Content-Type for FormData and handles 204 empty responses", async () => {
    const mockFetch = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    globalThis.fetch = mockFetch as unknown as typeof fetch;

    const fd = new FormData();
    fd.append("File", new Blob(["hello"], { type: "text/plain" }), "menu.csv");

    const res = await apiClient.post<void>("/t/{slug}/api/v1/menu/imports", fd, {
      tenantSlug: "rawaq-cafe",
      authScope: "tenant",
      responseType: "void",
    });
    expect(res).toBeUndefined();
    const headers = mockFetch.mock.calls[0][1]?.headers as Headers;
    expect(headers.get("Content-Type")).toBeNull();
  });
});

describe("backend/query-keys & adapters", () => {
  it("isolates admin, tenant, and public query keys", () => {
    expect(queryKeys.admin.domain("plans")).toEqual(["admin", "plans"]);
    expect(queryKeys.tenant.domain("cafe-a", "orders")).toEqual(["tenant", "cafe-a", "orders"]);
    expect(queryKeys.tenant.domain("cafe-b", "orders")).toEqual(["tenant", "cafe-b", "orders"]);
    expect(queryKeys.public.domain("guest-menu", "cafe-a", "qr1")).toEqual([
      "public",
      "guest-menu",
      "cafe-a",
      "qr1",
    ]);
  });

  it("adapts Swagger DTOs to UI view models", () => {
    expect(
      adaptApiOnboardingItem({
        requestId: "r1",
        state: "AwaitingReview",
        ownerEmail: "a@b.com",
        ownerFullName: "Karim",
        cafeName: "Rawaq",
        tenantSlug: "rawaq",
        planVersionId: "pv1",
        createdAt: "2026-01-01T00:00:00Z",
      }),
    ).toMatchObject({ id: "r1", cafeName: "Rawaq", ownerName: "Karim", source: "api" });

    expect(
      adaptApiPlan({
        id: "p1",
        key: "growth",
        name: "Growth",
        isSelectable: true,
        versions: [
          {
            planVersionId: "pv1",
            number: 1,
            price: "1200",
            currency: "EGP",
            period: "monthly",
            entitlements: [],
            createdAt: "2026-01-01",
            updatedAt: "2026-01-01",
          },
        ],
        createdAt: "2026-01-01",
        updatedAt: "2026-01-01",
      }),
    ).toMatchObject({ id: "p1", latestPrice: 1200, currency: "EGP", period: "monthly" });

    expect(
      adaptApiOrderFeedItem({
        id: "o1",
        orderNumber: 42,
        tableNumber: 5,
        serviceType: "DineIn",
        status: "Pending",
        guestDisplayName: "Omar",
        submittedAt: "2026-01-01T12:00:00Z",
      } as never),
    ).toMatchObject({ id: "o1", number: "42", tableNumber: "5", source: "api" });

    expect(
      adaptApiGuestProduct({
        id: "pr1",
        name: "Latte",
        description: "Creamy",
        kind: "Drink",
        caffeine: true,
        preparationMinutes: 3,
        categoryId: "c1",
        categoryName: "Hot",
        parentCategoryId: null,
        parentCategoryName: null,
        sizes: [{ id: "s1", name: "Regular", price: "75", isDefault: true }],
        addons: [{ id: "a1", name: "Oat milk", price: "20" }],
        tags: ["popular"],
      }),
    ).toMatchObject({ id: "pr1", name: "Latte", price: 75 });

    expect(
      adaptApiGuestOrder({
        orderNumber: 12,
        status: "Preparing",
        rejectionReason: null,
        tableNumber: 3,
        serviceType: "DineIn",
        submittedAt: "2026-01-01T12:00:00Z",
        responseDeadline: "2026-01-01T12:15:00Z",
        totalAmount: "150",
        items: [{ productName: "Latte", sizeName: "Regular", quantity: 2, addonNames: [] }],
      }),
    ).toMatchObject({ orderNumber: "12", total: 150 });
  });
});

describe("backend/security regressions", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    clearTokenSession("admin");
    clearTokenSession("tenant");
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("never attaches admin or tenant tokens to public requests", async () => {
    const future = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    setTokenSession("admin", {
      accessToken: "admin-tok",
      accessTokenExpiresAt: future,
      refreshToken: "admin-ref",
      refreshTokenExpiresAt: future,
    });
    setTokenSession("tenant", {
      accessToken: "tenant-tok",
      accessTokenExpiresAt: future,
      refreshToken: "tenant-ref",
      refreshTokenExpiresAt: future,
      tenantSlug: "rawaq-cafe",
    });

    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: "ok" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    globalThis.fetch = mockFetch as unknown as typeof fetch;

    await apiClient.get("/api/v1/onboarding/requests/r1/status", { authScope: "public" });
    const headers = mockFetch.mock.calls[0][1]?.headers as Headers;
    expect(headers.get("Authorization")).toBeNull();
  });

  it("requires tenant authScope for TenantGuestMutes endpoints", async () => {
    const future = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    setTokenSession("tenant", {
      accessToken: "tenant-mute-tok",
      accessTokenExpiresAt: future,
      refreshToken: "tenant-ref",
      refreshTokenExpiresAt: future,
      tenantSlug: "rawaq-cafe",
    });

    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ items: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    globalThis.fetch = mockFetch as unknown as typeof fetch;

    const { getGuestMutes } = await import("./modules/guest.service");
    await getGuestMutes("rawaq-cafe");
    const headers = mockFetch.mock.calls[0][1]?.headers as Headers;
    expect(headers.get("Authorization")).toBe("Bearer tenant-mute-tok");
  });

  it("shares a single refresh request on concurrent 401 responses and avoids infinite loops", async () => {
    const future = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    setTokenSession("admin", {
      accessToken: "stale-tok",
      accessTokenExpiresAt: future,
      refreshToken: "valid-ref",
      refreshTokenExpiresAt: future,
    });

    let refreshCalls = 0;
    const mockFetch = vi.fn(async (url: string) => {
      if (url.includes("/admin/auth/refresh")) {
        refreshCalls++;
        return new Response(
          JSON.stringify({
            accessToken: "new-tok",
            accessTokenExpiresAt: future,
            refreshToken: "new-ref",
            refreshTokenExpiresAt: future,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({ title: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/problem+json" },
      });
    });
    globalThis.fetch = mockFetch as unknown as typeof fetch;

    await Promise.allSettled([
      apiClient.get("/api/v1/admin/me", { authScope: "admin" }),
      apiClient.get("/api/v1/admin/plans", { authScope: "admin" }),
    ]);

    expect(refreshCalls).toBe(1);
  });
});
