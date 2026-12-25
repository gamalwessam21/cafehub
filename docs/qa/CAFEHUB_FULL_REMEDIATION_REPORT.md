# CafeHub — Full Production Remediation Report (AUD-01 through AUD-15)

- **Date:** 2026-12-25
- **Base Commit:** `62e3182` (`main`)
- **Contract Source of Truth:** Live OpenAPI 3.1.1 (`https://cafehub-backend.runasp.net/openapi/v1.json` — 175 paths, 210 operations, 279 schemas)
- **Safety Guarantees:** Zero fake data, zero invented endpoints/DTOs, zero real financial mutations, zero production DB changes, `src/routeTree.gen.ts` untouched, `bun.lock` untouched.

---

## Status Matrix (AUD-01 through AUD-15)

| ID | Severity | Status | Summary of Resolution |
|---|---|---|---|
| **AUD-01** | Critical | **FIXED (Frontend)** | `tableUrl(tb, cafeSlug?)` emits `?v=<qrToken>&cafe=<slug>`. Guest routes validate `cafe`/`tenant`/`v` search params. `GuestMenuPage` & `GuestOrderPage` split into `Api*`/`Demo*`, resolve slug from URL before `sessionStorage`, require `guestDisplayName` (1–64 chars, no digits, inline `firstFieldError`), add multi-size selection, and send strict `SubmitGuestOrderLineRequest`. |
| **AUD-02** | Critical | **FIXED (Frontend)** | `OwnerInventoryPage` split into `ApiOwnerInventory`/`DemoOwnerInventory` (removes conditional hooks). Replaced free-text `unit` with strict enum `<Select>` (`Kg \| G \| L \| Ml \| Piece \| Pack`). Added `tracksExpiry`, `nearExpiryDays`, Edit Item (`PUT /inventory/{id}`), Receive Batch (`POST /inventory/branches/{branchId}/batches`), Record Movement (`POST /branches/{branchId}/inventory/movements` — `Receive \| Consume \| Waste \| Adjust`), and tabs for **Items**, **Stock Levels**, **Alerts**, and **Movements**. |
| **AUD-03** | High | **FIXED (Frontend) + Backend Blocker** | `AdminTenantDetailsPage` now calls `useAdminTenantSubscriptionQuery` (`GET /api/v1/admin/tenants/{tenantId}/subscription`) and `useAdminTenantSubscriptionHistoryQuery` instead of onboarding request detail, displaying real plan/price/period/history and a clear 404 state. Missing `GET /api/v1/admin/tenants` documented as **BLK-01**. |
| **AUD-04** | High | **FIXED (Frontend)** | `AdminRequestDetailsPage` split into `ApiAdminRequestDetails`/`DemoAdminRequestDetails`, removed hardcoded `DEMO.rejectionReasons[0].en`, added real **Rejection Reason Dialog** with validation + `firstFieldError`, and rendered full `OnboardingRequestDetail` fields (phone, planKey, planVersionNumber, paymentStatus, paidAt, reviewedAt, rejectionReason). |
| **AUD-05** | High | **FIXED (Frontend)** | `OwnerPaymentsPage` now uses `useTenantPaymentsMultiBranchQuery` when "All branches" is selected (with partial-failure banner and branch labels, never silently picking branch 1) and adds a real rejection-reason dialog. `OwnerTablesPage` never silently picks branch 1 when multiple branches exist; it prompts and displays a branch selector (auto-selecting only when there is 1 branch or Manager has `me.branchId`). |
| **AUD-06** | High | **FIXED (Frontend) + Backend Blocker** | `OwnerSubscriptionPage` split into `ApiOwnerSubscription`/`DemoOwnerSubscription`, renders all `SubscriptionOverviewResponse` fields (`planName`, `planCode`, `planVersionNumber`, `price`, `currencyCode`, `periodNumber`, `periodStatus`, `startsAt`, `endsAt`, `status`, `tenantStatus`) + `useTenantSubscriptionHistoryQuery` history list, and shows a clean empty state on `404 Subscription.NotFound`. Missing seeded demo subscriptions documented as **BLK-02**. |
| **AUD-07** | High | **FIXED (Frontend)** | `OwnerMenuPage` split into `ApiOwnerMenu`/`DemoOwnerMenu` (removes conditional hooks). Removed hardcoded `kind: "Drink"`, `caffeine: false`, single `"Regular"` size. Added `kind` (`Drink \| Food`), `caffeine` toggle, `preparationMinutes`, `description`, `ingredients`, dynamic `sizes[]` editor with default selection, **Edit Product** (`PUT /menu/products/{id}` with `concurrencyToken`), **Deactivate/Reactivate**, category filter sidebar, search input, and link to photo import. |
| **AUD-08** | Medium | **FIXED (Frontend)** | `OwnerDashboardPage` now labels the insights section dynamically: **"Rules-based business insights"** (`رؤى الأعمال المبنية على القواعد`) unless `insights.source` indicates AI/LLM (`/ai|llm|openai|gemini/i`). |
| **AUD-09** | Medium | **FIXED (Frontend)** | Expanded targeted query invalidations in `src/backend/query/use-api-mutations.ts` across orders, bills, payments, refunds, inventory (`inventory`, `inventory-stock`, `inventory-alerts`, `inventory-movements`), `dashboard`, `dashboard-leakage`, and `insights`. |
| **AUD-10** | Medium | **FIXED (Frontend)** | Upgraded `formatApiDate(value, timeZone?)` and `toApiDateRange(range, timeZone?)` to use `Intl.DateTimeFormat("en-CA", { timeZone })` with safe fallback. Wired `profileQ.data?.timezone` into `OwnerDashboardPage`, `OwnerInsightsPage`, and `OwnerReportsPage`. |
| **AUD-11** | Medium | **BACKEND BLOCKER** | `manager@demo-nagma.test` returns `401` because it is inactive in Najma DB. Documented as **BLK-03**; no unauthorized production DB change made. |
| **AUD-12** | Medium | **FIXED (Frontend)** | Added `firstFieldError(error, ...fieldNames)` (case-insensitive ProblemDetails lookup) in `src/backend/errors/api-error.ts` and wired it into Guest checkout, Inventory item/receive/movement, Menu product, Payments reject, and Admin request reject forms. |
| **AUD-13** | Medium | **PARTIAL (Scoped)** | Wired 12 additional UI-critical OpenAPI operations (`48 → 60 / 210` UI-connected; `14 → 9` unused hooks). Remaining 141 service-only endpoints (printing connectors, attendance devices, promo banners, RBAC roles/permissions, WiFi vouchers) remain typed and ready in `src/backend/modules/` for future product phases. See `CAFEHUB_ENDPOINT_COVERAGE_AFTER_FIXES.md`. |
| **AUD-14** | Low | **IMPROVED** | Eliminated conditional hook calls across all modified pages (`OwnerInventoryPage`, `OwnerMenuPage`, `OwnerPaymentsPage`, `OwnerTablesPage`, `OwnerSubscriptionPage`, `AdminTenantDetailsPage`, `AdminRequestDetailsPage`, `GuestMenuPage`, `GuestOrderPage`). Zero uncontrolled repo-wide Prettier rewrite performed. |
| **AUD-15** | Low | **BACKEND BLOCKER** | No forgot-password or tenant notifications feed endpoints exist in live OpenAPI. Documented as **BLK-04** and **BLK-05**. |

---

## Modified & Added Source Files

- `src/backend/errors/api-error.ts`
- `src/backend/tenant/branch-context.ts`
- `src/backend/query/use-api-queries.ts`
- `src/backend/query/use-api-mutations.ts`
- `src/backend/remediation.test.ts` *(new)*
- `src/shared/utils/table-url.ts`
- `src/routes/t.$tableId.index.tsx`
- `src/routes/t.$tableId.order.$orderId.tsx`
- `src/features/guest/pages/GuestMenuPage.tsx`
- `src/features/guest/pages/GuestOrderPage.tsx`
- `src/features/owner/pages/OwnerInventoryPage.tsx`
- `src/features/owner/pages/OwnerPaymentsPage.tsx`
- `src/features/owner/pages/OwnerTablesPage.tsx`
- `src/features/owner/pages/OwnerSubscriptionPage.tsx`
- `src/features/owner/pages/OwnerMenuPage.tsx`
- `src/features/owner/pages/OwnerDashboardPage.tsx`
- `src/features/owner/pages/OwnerInsightsPage.tsx`
- `src/features/owner/pages/OwnerReportsPage.tsx`
- `src/features/admin/pages/AdminTenantDetailsPage.tsx`
- `src/features/admin/pages/AdminRequestDetailsPage.tsx`
