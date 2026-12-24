# CafeHub Migration Progress

## Phase 0 — Audit and Baseline
- [x] Inspect repository structure, git status, package.json, tsconfig, vite/vitest/eslint configs
- [x] Inspect SSR/routing (`src/router.tsx`, `src/start.ts`, `src/server.ts`, `src/routes/__root.tsx`)
- [x] Inspect Demo System (`src/lib/demo/*`, `rules.test.ts`) and i18n (`src/lib/i18n/index.tsx`)
- [x] Inspect Lovable metadata (`.lovable/`, `src/lib/lovable-error-reporting.ts`, `@lovable.dev/vite-tanstack-config`)
- [x] Map all 46 routes to target feature modules
- [x] Map OpenAPI 3.1.1 (`CafeHub.WebApi | v1`) paths to backend modules and frontend features
- [x] Write `docs/migration/audit-report.md`
- [x] Run baseline `bun install --frozen-lockfile`, `bun run lint`, `bun run test`, `bun run build` (Bun 1.4.5; install/test/build PASS, lint FAIL with 2,424 prettier + 3 non-prettier baseline errors)

## Phase 1 — Architecture Foundation
- [x] Verify local-only state (no `.git`, no GitHub remote)
- [x] Create `src/app/config/app.config.ts` (`DataSourceMode` defaulting to `"demo"`)
- [x] Extract `QueryProvider`, `DirectionProvider`, and `AppProviders` into `src/app/providers/`
- [x] Update `src/routes/__root.tsx` to use `AppProviders` (preserving SSR `readLang()`, `QueryClient` per request, and `DemoSwitcher`)
- [x] Establish `src/shared/hooks/` and `src/shared/utils/cn.ts` with backward-compatible re-exports
- [x] Preserve `src/start.ts`, `src/server.ts`, `src/router.tsx`, `src/routeTree.gen.ts`, and `src/lib/demo/` unchanged
- [x] Verify `bunx tsc --noEmit`, `bun run test` (20/20), `bun run build`, and `bun run lint` (no new errors)
- [x] Write `docs/architecture/overview.md` and `docs/architecture/folder-structure.md`

## Phase 2 — Feature Migration
### Subphase 2.1 — Demo State and Localization Migration
- [x] Move `src/lib/demo/` → `src/state/demo/` (store, seed, selectors, config, hooks, types, util, images, `rules.test.ts`)
- [x] Move `src/lib/i18n/` → `src/i18n/` (`index.tsx`, preserving `cafehub_lang` cookie, `ar` default, RTL/LTR, `createServerFn`)
- [x] Update all 83 importing files across `src/` to `@/state/demo` and `@/i18n` (0 remaining `lib/demo` or `lib/i18n` references)
- [x] Verify `bunx tsc --noEmit`, `bun run test` (20/20), and `bun run build`
- [x] Boundary review: move `landing/assets.ts` → `src/assets/lp/index.ts`; move `DemoSwitcher` & `ProvisioningRunner` → `src/features/demo/`; move `RoleGate` & `NotificationsBell` → `src/app/components/`; move `GuestFrame` → `src/features/guest/components/GuestFrame.tsx`; decouple `AppShell` via `notifications` slot

### Subphase 2.2 — Shared Components, Hooks, and Utilities
- [x] Audit and classify `src/components/`, `src/hooks/`, and `src/lib/utils.ts`
- [x] Move 46 UI primitives + 9 composed UI widgets into `src/shared/components/ui/`
- [x] Move 5 brand components (`CountUp`, `DemoTag`, `LanguageSwitch`, `Logo`, `Reveal`) into `src/shared/components/brand/`
- [x] Move `AppShell`, `AuthLayout`, `GuestFrame`, `PageHeader`, `DemoSwitcher`, `ProvisioningRunner` into `src/shared/components/layouts/`
- [x] Move `RoleGate` and `NotificationsBell` into `src/shared/components/navigation/`
- [x] Update 127 files across `src/` to `@/shared/*` imports, update `components.json` aliases, and remove legacy re-export shims (`src/hooks/`, `src/lib/utils.ts`, `src/components/app/`, `src/components/onboarding/`, `src/components/guest/`)
- [x] Keep feature/domain-specific components (`landing/`, `menu/`, `orders/`, `owner/`, `staff/`) in `src/components/` for Subphase 2.3
- [x] Verify `bunx tsc --noEmit`, `bun run test` (20/20), and `bun run build`
- [x] Boundary review: move `landing/assets.ts` → `src/assets/lp/index.ts`; move `DemoSwitcher` & `ProvisioningRunner` → `src/features/demo/`; move `RoleGate` & `NotificationsBell` → `src/app/components/`; move `GuestFrame` → `src/features/guest/components/GuestFrame.tsx`; decouple `AppShell` via `notifications` slot

### Subphase 2.3 — Feature Page Extraction
- [x] **Batch 1 — Landing**: Move `src/components/landing/*` (11 files) → `src/features/landing/components/`, extract `LandingPage` → `src/features/landing/pages/LandingPage.tsx`, convert `src/routes/index.tsx` to lightweight route wrapper; verify `tsc`, `test` (20/20), `build`
- [x] **Batch 2 — Authentication**: Extract `LoginPage` & `ForgotPasswordPage` → `src/features/authentication/pages/`, convert `src/routes/login.tsx` (`ssr: false`, `validateSearch`) and `src/routes/forgot-password.tsx` (SSR) to lightweight wrappers; verify `tsc`, `test` (20/20), `build`
- [x] **Batch 3 — Onboarding**: Extract `GetStartedPage` & `OnboardingRequestPage` → `src/features/onboarding/pages/`, convert `src/routes/get-started.tsx` (`ssr: false`, `validateSearch`) and `src/routes/onboarding.$requestId.tsx` (`ssr: false`, `$requestId` param) to lightweight wrappers; verify `tsc`, `test` (20/20), `build`
- [x] **Batch 4 — Demo**: Organize `src/features/demo/components/{DemoSwitcher,ProvisioningRunner}.tsx`, extract `DemoPage` → `src/features/demo/pages/DemoPage.tsx`, convert `src/routes/demo.tsx` (`ssr: false`) to wrapper; verify `tsc`, `test` (20/20), `build`
- [x] **Batch 5 — Admin**: Extract `AdminLayout` → `src/features/admin/components/` and 9 Admin pages → `src/features/admin/pages/`; convert 10 Admin routes to lightweight wrappers while preserving `admin.requests.tsx` & `admin.tenants.tsx` `<Outlet />` layouts and `RoleGate(["super_admin"])`; verify `tsc`, `test` (20/20), `build`
- [x] **Batch 6 — Owner**: Move `tableUrl` → `src/shared/utils/table-url.ts`; move `src/components/owner/*` → `src/features/owner/{components,hooks,utils}/`; extract `OwnerLayout` + 16 Owner pages → `src/features/owner/`; convert 17 Owner routes to wrappers while preserving `owner.menu.tsx` `<Outlet />`, `validateSearch` on `owner.orders.tsx`, and `RoleGate(["owner"])`; verify `tsc`, `test` (20/20), `build`
- [x] **Batch 7 — Staff**: Move `src/components/staff/*` → `src/features/staff/hooks/`, extract `StaffLayout` + 5 Staff pages → `src/features/staff/`, convert 6 Staff routes to wrappers preserving `RoleGate(["captain", "barista"])` / `RoleGate(["captain"])` and `validateSearch` on `staff.attendance.tsx`; keep shared domain `src/components/{orders,menu}/` for Batch 8/2.4; verify `tsc`, `test` (20/20), `build`
- [x] **Batch 8 — Guest**: Extract `GuestLayout` → `src/features/guest/components/GuestLayout.tsx` and `GuestMenuPage` & `GuestOrderPage` → `src/features/guest/pages/`; convert all 3 Guest routes (`t.$tableId.tsx`, `t.$tableId.index.tsx`, `t.$tableId.order.$orderId.tsx`) to lightweight wrappers preserving `ssr: false`, `validateSearch`, `head()`, `$tableId`/`$orderId` params; keep cross-role Demo-domain `src/components/orders/` (`OrderFeed`, `OrderDetail`, `BillPanel`, `Receipt`) and `src/components/menu/Customizer.tsx` in place until Subphase 2.4 to avoid `Shared -> Demo State` violations and cross-feature private imports; verify `tsc`, `test` (20/20), `build`

### Subphase 2.4 — Cleanup and Final Verification
- [x] Audit all 46 `.tsx` route files (`__root.tsx` + 45 thin route wrappers) and `src/routeTree.gen.ts` consistency
- [x] Audit `src/components/` (`orders/` and `menu/Customizer.tsx` retained as cross-role Demo-domain modules)
- [x] Audit dependency boundaries: `0` `Shared -> Feature/Demo` violations, `0` `Demo State -> Feature/Routes` violations, `0` cross-feature private imports, `0` circular dependencies (211 nodes)
- [x] Verify `bunx tsc --noEmit` (`exit 0`), `bun run test` (`exit 0`, 20/20), `bun run build` (`exit 0`), `bun run lint` (`exit 1`, 2,414 problems: 2,396 Prettier-fixable + 3 non-Prettier baseline errors + 15 warnings — improved vs Phase 0's 2,442)
- [x] Assess Backend Integration readiness: **READY WITH CONDITIONS** (browser-level E2E/visual verification not yet executed; `src/components/{orders,menu}/` remain cross-role Demo-domain modules pending Phase 3+)

## Phase 3 — Backend Core
- [x] Fetch/inspect OpenAPI 3.1.1 (`swaggerr.json`: 175 paths, 210 operations, 279 schemas; live `/swagger/v1/swagger.json` returned 404)
- [x] Add `.env.example`, `src/backend/config/{environment,data-source.config}.ts`, `src/backend/errors/api-error.ts`, `src/backend/tenant/tenant-context.ts`
- [x] Implement isolated Admin/Tenant auth (`src/backend/auth/{token-storage,auth-session}.ts`) and centralized `apiClient` (`src/backend/client/api-client.ts`)
- [x] Generate `src/backend/contracts/swagger.types.ts` (279 schemas) and 15 domain service modules (`src/backend/modules/*.service.ts`, 210 operations)
- [x] Add `src/backend/adapters/domain-adapters.ts`, `src/backend/query/{query-keys,use-api-queries}.ts`, and `src/backend/backend.test.ts`

## Phase 4 — Authentication & Initial API Slices
- [x] Integrate `LoginPage`, `ForgotPasswordPage`, `RoleGate`, `AppProviders` cache cleanup, `GetStartedPage`, and `OnboardingRequestPage`
- [x] Integrate `AdminRequestsPage`, `AdminRequestDetailsPage`, `AdminSubscriptionsPage`, `OwnerOrdersPage`, and `StaffBillsPage` with `ApiStatusBanner` (zero silent Demo fallback)

## Phase 5 — Gradual Feature Integration
- [x] All 210 operations implemented at service layer (`17` Integrated in UI, `193` Service only) — tracked in `docs/backend/api-coverage-matrix.md`

## Phase 7 — Live OpenAPI 3.1.1 Alignment, Orders.BranchRequired Fix & Production Hardening
- [x] Diffed live `https://cafehub-backend.runasp.net/openapi/v1.json` (HTTP 200) against uploaded `swaggerr.json`: discovered 22 required param/header diffs and 33 changed schemas (string enums + `BillDetail.receiptId`)
- [x] Fixed `Orders.BranchRequired` 400: gated `useTenantOrdersQuery` and `useTenantAttendanceQuery` on non-empty `BranchId`, added deduplicated `useTenantOrdersMultiBranchQuery` with partial-failure reporting, updated `OwnerLayout`, `OwnerOrdersPage`, `StaffLayout`, `StaffDashboardPage`, `StaffKitchenPage`, `StaffAttendancePage`
- [x] Added shared `resolveIdempotencyKey` helper in `src/backend/client/api-client.ts` and wired required `Idempotency-Key` header on all 10 live OpenAPI mutation endpoints
- [x] Completed API-mode views for `OwnerSettingsPage`, `OwnerNotificationsPage`, `OwnerReportsPage`, and `StaffNewOrderPage` (assisted order creation), eliminating production Demo data leaks
- [x] Hardened `RoleGate.tsx` to enforce Owner vs Staff role access using `useTenantMeQuery`
- [x] Split `StaffKitchenPage` and `StaffAttendancePage` into `Api*`/`Demo*` components (`0` non-Prettier lint issues across all 22 touched files)
- [x] Added `Idempotency-Key` compliance test for all 9 tenant/guest mutations in `src/backend/swagger-compliance.test.ts` (51 passing tests across 6 files)
- [x] Added `src/backend/tenant/branch-context.ts` (`formatApiDate`, `toApiDateRange`, `useSelectedBranchFilter`, `resolveOptionalBranchId`, `resolveRequiredBranchId`)
- [x] Fixed `postOnboardingRequestsByIdPayments` (`Idempotency-Key` header + stable per-attempt key in `GetStartedPage.tsx`)
- [x] Fixed `useTenantDashboardQuery`, `useTenantDashboardLeakageQuery`, `useTenantInsightsQuery` (`from`, `to` `YYYY-MM-DD`, optional `branchId`) and wired full DTOs in `OwnerDashboardPage.tsx` & `OwnerInsightsPage.tsx`
- [x] Fixed `useTenantPaymentsQuery`, `useTenantBillsQuery`, `useTenantOrdersQuery` (`BranchId` parameter + query-key isolation) and wired `OwnerPaymentsPage.tsx`, `StaffBillsPage.tsx`, `OwnerOrdersPage.tsx`, `StaffDashboardPage.tsx`
- [x] Added `src/backend/swagger-compliance.test.ts` (6 tests); total 50 passing tests across 6 files
- [x] See verification report (`tsc`, `test`, `build`, `lint`)
