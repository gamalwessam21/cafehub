# CafeHub — Microsoft Edge Bug Discovery & Fix Report

- **Date:** 2026-12-24
- **Base Commit Tested Live:** `d65295c`
- **Verification Scope:** Visible Microsoft Edge (`Edg/159.0.4402.78`), live backend `https://cafehub-backend.runasp.net/`, live OpenAPI `https://cafehub-backend.runasp.net/openapi/v1.json`.

---

## Fixed Frontend Bugs

### BUG-01 — Transient `403` calls & Manager locked out of `/owner`
- **Severity:** High (Auth / UX / Network noise)
- **Affected Accounts:** All Staff (`Captain`, `Cashier`, `Barista`, `Head of Barista`) and `Qamar Manager`
- **Observed Behavior:** Navigating to `/owner` mounted `<OwnerLayout>` + `<OwnerDashboardPage>` before `/me` finished loading, firing `403` calls to `/dashboard`, `/dashboard/leakage`, `/insights`, and `/branches`. In addition, `Manager` (32 permissions, single assigned `branchId`) was redirected to `/staff` and blocked from `/owner`.
- **Root Cause:** `RoleGate.tsx` did not wait for `meQ.isLoading` before mounting Owner routes, and `LoginPage.tsx` / `RoleGate.tsx` did not treat `Manager` as an Owner-portal user.
- **Fix:**
  - Added `hasTenantPermission` and `isOwnerPortalUser` in `src/backend/tenant/branch-context.ts`.
  - Updated `src/app/components/RoleGate.tsx` to show a loader while `/me` resolves for Owner-only routes and allow `Owner` + `Manager` into `/owner`.
  - Updated `src/features/authentication/pages/LoginPage.tsx` to route `Owner` and `Manager` to `/owner`.
  - Updated `OwnerLayout.tsx` and `BranchFilter.tsx` to scope `Manager` to `me.branchId` and hide unpermitted navigation items (`Branches`, `Café profile`, `Settings`, `Subscription`).
- **Regression Test:** `src/backend/swagger-compliance.test.ts` — exact role/permission tests for Owner, Manager, Captain, Cashier, Barista, Head of Barista.

### BUG-02 — Unconditional `GET /branches` returning `403` for Barista, Head Barista & Manager
- **Severity:** High
- **Affected Accounts:** Najma/Qamar `Barista`, `Head of Barista`, and `Manager`
- **Observed Behavior:** Every Staff page (and Manager's `/owner` routes) called `GET /t/{slug}/api/v1/branches` and received `403 Forbidden`, even though `/me` already supplied `branchId`. Barista/Head Barista also triggered `403` on `/staff/bills` (and Qamar Barista/Head Barista on `/staff/attendance`).
- **Root Cause:** `useTenantBranchesQuery` was enabled unconditionally without checking `me.branchId` or `branches.read` permission; `StaffLayout` / `StaffBillsPage` / `StaffAttendancePage` did not check `bills.view` / `attendance.view`.
- **Fix:** Gated `useTenantBranchesQuery` on `hasTenantPermission(meQ.data, "branches.read")` (and `!meBranchId` on single-branch pages) across `OwnerLayout`, `BranchFilter`, `OwnerDashboardPage`, `OwnerInsightsPage`, `OwnerOrdersPage`, `OwnerPaymentsPage`, `OwnerReportsPage`, `OwnerBranchesPage`, `OwnerSettingsPage`, `OwnerStaffPage`, `OwnerTablesPage`, `StaffLayout`, `StaffDashboardPage`, `StaffKitchenPage`, `StaffBillsPage`, `StaffAttendancePage`, and `StaffNewOrderPage`. Guarded `/staff/bills` with `bills.view` and `/staff/attendance` with `attendance.view`.

### BUG-03 — TanStack Query retried client-side `4xx` errors (`404`/`403`)
- **Severity:** High (UX / Network)
- **Observed Behavior:** `/owner/subscription` received `404 Subscription.NotFound` but retried multiple times, leaving a loading banner visible (`owner-subscription.png`).
- **Root Cause:** `new QueryClient()` in `src/router.tsx` used the default `retry: 3` for all errors.
- **Fix:** Added exported `shouldRetryQuery` in `src/router.tsx` that never retries `ApiError` with status `400..499` and retries 5xx/network errors up to 2 times.
- **Regression Test:** `src/backend/swagger-compliance.test.ts` — verifies `shouldRetryQuery` skips `400`, `403`, `404` and retries `500` up to 2 times.

### BUG-04 — RTL Switch thumb pushed outside track in Arabic
- **Severity:** Medium (Visual / RTL)
- **Observed Behavior:** On `/owner/staff` (`owner-staff.png`), active staff toggles showed a solid brown pill with no visible white thumb inside.
- **Root Cause:** `src/shared/components/ui/switch.tsx` used `data-[state=checked]:translate-x-4`, pushing the thumb rightward outside the pill in `dir="rtl"`.
- **Fix:** Added `rtl:data-[state=checked]:-translate-x-4`.

### BUG-05 — Captain-assisted order failed with `409 Orders.PriceChanged`
- **Severity:** Critical (Core Business Flow)
- **Observed Behavior:** `POST /t/demo-nagma/api/v1/orders/assisted` returned `409 Orders.PriceChanged` during live E2E testing when `sizeId: null`, `expectedUnitPrice`, and `expectedAddonPrices` were omitted.
- **Root Cause:** `StaffNewOrderPage.tsx` cast `lines` `as never` without loading product `sizes` or sending `sizeId`, `expectedUnitPrice`, and `expectedAddonPrices`.
- **Fix:** Updated `StaffNewOrderPage.tsx` to fetch product details via `getMenuProductsById(slug, p.id)` when adding a product, select the real default size, and submit the strict `SubmitGuestOrderLineRequest` DTO. Verified live with `POST /t/demo-nagma/api/v1/orders/assisted` returning **`201 Created`**.

---

## Backend / Environment Blockers (Not Frontend Bugs)

| ID | Status | Evidence | Required Backend / Admin Action |
|---|---|---|---|
| BLK-01 | `401 Auth.InvalidCredentials` | `manager@demo-nagma.test` is shown as **inactive (`غير نشط`)** in Najma's live staff directory on `/owner/staff`. | Reactivate the account in Najma's staff directory if Manager QA testing is desired. |
| BLK-02 | `404 Subscription.NotFound` | Both `GET /t/demo-nagma/api/v1/subscription` and `GET /t/demo-qamar/api/v1/subscription` return `404`. | Seed subscription rows for the demo tenants (frontend now surfaces the 404 immediately without retrying). |
| BLK-03 | Deployment Lag | Fixes committed after `d65295c` require Vercel auto-deploy from `main` to go live at `https://cafehub-eight.vercel.app/`. | Verify Vercel builds and deploys the latest `main` commit before re-running the production Edge pass. |
