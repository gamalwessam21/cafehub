# CafeHub — Phase 0 Audit Report & Migration Plan

## 1. Executive Summary

CafeHub is a TanStack Start + React 19 + TypeScript + Tailwind CSS 4 + Zustand + TanStack Query multi-tenant café management prototype. Currently, all application state across **Super Admin**, **Café Owner**, **Staff (Captain & Barista/Kitchen)**, and **Guest (QR Table Ordering)** lives in a single persisted Zustand store (`src/lib/demo/store.ts`) seeded by `src/lib/demo/seed.ts`.

This audit establishes the baseline before refactoring into a scalable feature-based architecture (`src/app`, `src/features`, `src/backend`, `src/shared`, `src/state/demo`) and gradually integrating the `CafeHub.WebApi | v1` OpenAPI 3.1.1 contract.

---

## 2. Repository & Environment Findings

- **Git status**: The workspace directory (`cafehub-production-main`) does **not** contain a `.git` repository. No branch/remote/commit history exists locally.
- **Package manager**: `bun.lock` and `bunfig.toml` are present; `node_modules` was not installed initially. `bun` was not on `PATH` initially (installing Bun to run `bun install`, `bun run lint`, `bun test`, and `bun run build`).
- **Lovable metadata & integration**:
  - `.lovable/project.json` (`tanstack_start_ts_current` template metadata), `.lovable/migrate-external-project/ledger.json`, and `.lovable/north-star/north-star.md` are present.
  - `vite.config.ts` uses `@lovable.dev/vite-tanstack-config` (provides TanStack devtools, `tanstackStart`, `viteReact`, `tailwindcss`, `tsConfigPaths`, `nitro`, `VITE_*` env injection, `@` alias, React/TanStack dedupe, and error logger plugins).
  - `src/lib/lovable-error-reporting.ts` forwards React error boundary exceptions to `window.__lovableEvents` / `window.__lovableReportRuntimeError` when running inside the Lovable editor preview.
  - **Decision**: Preserve `.lovable/`, `@lovable.dev/vite-tanstack-config`, and `src/lib/lovable-error-reporting.ts` — they are required for Lovable editor sync, build plugins, and preview telemetry.

---

## 3. Current Architecture Diagram

```text
src/
├── router.tsx              # Creates QueryClient per request + TanStack Router (routeTree.gen.ts)
├── start.ts                # TanStack Start instance: errorMiddleware + csrfMiddleware
├── server.ts               # Nitro/SSR server entry wrapper + h3 error normalization
├── styles.css              # Tailwind v4 tokens, RTL/LTR utilities, motion keyframes
├── routes/                 # 46 file-based route files (contain BOTH route defs AND full page UIs)
│   ├── __root.tsx          # RootShell (html lang/dir), QueryClientProvider, I18nProvider, DirectionProvider, DemoSwitcher
│   ├── index.tsx           # Landing page
│   ├── login.tsx, forgot-password.tsx, get-started.tsx, onboarding.$requestId.tsx, demo.tsx
│   ├── admin*.tsx          # Super Admin layout + 10 pages
│   ├── owner*.tsx          # Owner layout + 16 pages
│   ├── staff*.tsx          # Staff layout + 5 pages
│   └── t.$tableId*.tsx     # Guest QR layout + 2 pages
├── components/
│   ├── app/                # AppShell, RoleGate, DemoSwitcher, Charts, StatCard, PageHeader, etc.
│   ├── brand/              # Logo, LanguageSwitch, DemoTag, Reveal, CountUp
│   ├── landing/            # Landing page sections & assets
│   ├── onboarding/         # AuthLayout, Stepper
│   ├── guest/              # GuestFrame, GuestMessage
│   ├── menu/               # Customizer
│   ├── orders/             # OrderFeed, OrderDetail, BillPanel, Receipt
│   ├── owner/              # BranchFilter, RangeTabs, ProductEditor, InsightCard, scope.ts, csv.ts, printQr.ts
│   ├── staff/              # scope.ts, useNewOrderAlert.ts
│   └── ui/                 # Radix-based shadcn/ui primitives
├── hooks/                  # use-hydrated.ts, use-mobile.tsx
└── lib/
    ├── demo/               # store.ts, seed.ts, selectors.ts, config.ts, types.ts, hooks.ts, util.ts, images.ts, rules.test.ts
    ├── i18n/               # index.tsx (SSR cookie + client cookie, ar default, RTL/LTR)
    ├── error-capture.ts, error-page.ts, lovable-error-reporting.ts, utils.ts
```

### Key Architectural Observations
1. **Route files are fat**: Pages like `owner.index.tsx` (541 lines), `get-started.tsx` (257 lines), `owner.payments.tsx` (245 lines), `owner.inventory.tsx` (220 lines), `t.$tableId.index.tsx` (217 lines) embed full UI, business logic, and direct `demo.*` store calls inside `src/routes/`.
2. **SSR & Hydration**:
   - Only `/` (`index.tsx`) and `/forgot-password` are SSR-enabled.
   - All app workspaces (`/owner`, `/admin`, `/staff`, `/t/$tableId`, `/login`, `/get-started`, `/onboarding/$requestId`, `/demo`) use `ssr: false` because Demo state is `localStorage`-backed.
   - `src/router.tsx` creates a fresh `QueryClient` per request (safe for SSR).
   - `src/start.ts` configures `errorMiddleware` and `csrfMiddleware`.
3. **Localization**: `src/lib/i18n/index.tsx` uses `cafehub_lang` cookie (default `ar`, RTL) read on server via `createServerFn` and on client via `document.cookie`.
4. **TypeScript**: `tsconfig.json` has `strict: true`, with `noUncheckedIndexedAccess: false`, `exactOptionalPropertyTypes: false`, `noPropertyAccessFromIndexSignature: false`.

---

## 4. Existing Route Inventory & Feature Migration Map

| Route File | URL | SSR | Target Feature Module |
| --- | --- | --- | --- |
| `index.tsx` | `/` | SSR | `features/landing` |
| `login.tsx` | `/login` | `false` | `features/authentication` |
| `forgot-password.tsx` | `/forgot-password` | SSR | `features/authentication` |
| `get-started.tsx` | `/get-started` | `false` | `features/onboarding` |
| `onboarding.$requestId.tsx` | `/onboarding/$requestId` | `false` | `features/onboarding` |
| `demo.tsx` | `/demo` | `false` | `features/demo` |
| `admin.tsx` | `/admin` (layout) | `false` | `features/admin` |
| `admin.index.tsx` | `/admin` | `false` | `features/admin` |
| `admin.requests*.tsx` | `/admin/requests`, `/admin/requests/$id` | `false` | `features/admin` |
| `admin.provisioning.tsx` | `/admin/provisioning` | `false` | `features/admin` |
| `admin.tenants*.tsx` | `/admin/tenants`, `/admin/tenants/$id` | `false` | `features/admin` |
| `admin.subscriptions.tsx` | `/admin/subscriptions` | `false` | `features/admin` |
| `admin.audit.tsx` | `/admin/audit` | `false` | `features/admin` |
| `admin.settings.tsx` | `/admin/settings` | `false` | `features/admin` |
| `owner.tsx` | `/owner` (layout) | `false` | `features/owner` |
| `owner.index.tsx` | `/owner` | `false` | `features/owner/dashboard` |
| `owner.notifications.tsx` | `/owner/notifications` | `false` | `features/owner/settings` (or notifications) |
| `owner.orders.tsx` | `/owner/orders` | `false` | `features/owner/orders` |
| `owner.payments.tsx` | `/owner/payments` | `false` | `features/owner/payments` |
| `owner.inventory.tsx` | `/owner/inventory` | `false` | `features/owner/inventory` |
| `owner.staff.tsx` | `/owner/staff` | `false` | `features/owner/staff` |
| `owner.menu*.tsx` | `/owner/menu`, `/owner/menu/import` | `false` | `features/owner/menu` |
| `owner.tables.tsx` | `/owner/tables` | `false` | `features/owner/tables` |
| `owner.branches.tsx` | `/owner/branches` | `false` | `features/owner/branches` |
| `owner.wifi.tsx` | `/owner/wifi` | `false` | `features/owner/wifi` |
| `owner.reports.tsx` | `/owner/reports` | `false` | `features/owner/reports` |
| `owner.insights.tsx` | `/owner/insights` | `false` | `features/owner/insights` |
| `owner.profile.tsx` | `/owner/profile` | `false` | `features/owner/settings` |
| `owner.settings.tsx` | `/owner/settings` | `false` | `features/owner/settings` |
| `owner.subscription.tsx` | `/owner/subscription` | `false` | `features/owner/subscription` |
| `staff.tsx` | `/staff` (layout) | `false` | `features/staff` |
| `staff.index.tsx` | `/staff` | `false` | `features/staff/captain` |
| `staff.new-order.tsx` | `/staff/new-order` | `false` | `features/staff/captain` |
| `staff.bills.tsx` | `/staff/bills` | `false` | `features/staff/bills` |
| `staff.kitchen.tsx` | `/staff/kitchen` | `false` | `features/staff/kitchen` |
| `staff.attendance.tsx` | `/staff/attendance` | `false` | `features/staff/attendance` |
| `t.$tableId.tsx` | `/t/$tableId` (layout) | `false` | `features/guest` |
| `t.$tableId.index.tsx` | `/t/$tableId` | `false` | `features/guest/menu` & `cart` |
| `t.$tableId.order.$orderId.tsx` | `/t/$tableId/order/$orderId` | `false` | `features/guest/orders` & `billing` |

---

## 5. Demo State Dependency Map

- **Store**: `src/lib/demo/store.ts` (`useDemo` Zustand persisted store under `"cafehub-demo"`, plus `demo` action object).
- **Selectors**: `src/lib/demo/selectors.ts` (derived bill summaries, stock levels, inventory alerts, KPIs, leakage signals, insights, revenue series, peak hours).
- **Hooks**: `src/lib/demo/hooks.ts` (`useData`, `useSession`, `useCurrentCafe`, `useCurrentStaff`).
- **Config & Seed**: `src/lib/demo/config.ts`, `src/lib/demo/seed.ts`.
- **Tests**: `src/lib/demo/rules.test.ts` (covers orders, idempotency, pricing snapshots, billing/hybrid/receipts, WiFi vouchers, inventory/waste/alerts, onboarding/provisioning).
- **Migration target**: `src/state/demo/` (preserving `"cafehub-demo"` localStorage key, `DATA_VERSION`, shared cross-role state, and all `rules.test.ts` assertions).

---

## 6. Swagger-to-Feature Mapping (`CafeHub.WebApi | v1`)

- **Global APIs**:
  - `AdminAuth`: `/api/v1/admin/auth/login`, `/refresh`, `/logout` + `Admin`: `/api/v1/admin/me` → `backend/auth/` & `features/authentication`
  - `AdminOnboardingRequests`: `/api/v1/admin/onboarding-requests/*` → `backend/modules/admin/` & `features/admin`
  - `AdminPlans`: `/api/v1/admin/plans/*` → `backend/modules/admin/` & `features/admin`
  - `AdminTenantSubscription`, `AdminSchemaUpgrades`, `AdminNotifications`, `AdminDevSeed` → `backend/modules/admin/` & `features/admin`
  - `OnboardingRequests`: `/api/v1/onboarding/requests/*` → `backend/modules/onboarding/` & `features/onboarding`
- **Tenant APIs (`/t/{slug}/api/v1/...`)**:
  - `TenantAuth` & `TenantMe` & `TenantPermissions`: `/auth/*`, `/me`, `/me/password`, `/permissions`, `/role-presets` → `backend/auth/` & `features/authentication`
  - `TenantDashboard` & `TenantInsights`: `/dashboard/*`, `/insights` → `backend/modules/dashboard/` & `features/owner/dashboard`, `features/owner/insights`
  - `TenantCafeProfile` & `TenantBranches`: `/cafe-profile/*`, `/branches/*` → `backend/modules/branches/` & `features/owner/branches`, `features/owner/settings`
  - `TenantMenuCategories`, `TenantProducts`, `TenantBranchProductAvailability`, `TenantMenuImports`, `TenantPromoBanners`: `/menu/*`, `/branches/{branchId}/menu/*`, `/promotions/banners/*` → `backend/modules/menu/`, `backend/modules/products/` & `features/owner/menu`
  - `TenantOrders`, `TenantGuestMutes`: `/orders/*`, `/guest-mutes/*` → `backend/modules/orders/` & `features/owner/orders`, `features/staff/captain`
  - `TenantBills`, `TenantPayments`, `TenantPaymentSettings`, `TenantReceipts`, `TenantRefundRequests`: `/bills/*`, `/payments/*`, `/payment-settings`, `/receipts/*`, `/refund-requests/*` → `backend/modules/payments/` & `features/owner/payments`, `features/staff/bills`
  - `TenantInventory`, `TenantBranchInventory`, `TenantStations`, `TenantProductStationAssignments`: `/inventory/*`, `/branches/{branchId}/inventory/movements`, `/branches/{branchId}/stations/*` → `backend/modules/inventory/` & `features/owner/inventory`, `features/staff/kitchen`
  - `TenantStaff`, `TenantRoles`: `/staff/*`, `/roles/*` → `backend/modules/staff/` & `features/owner/staff`
  - `TenantAttendance`, `TenantAttendanceDevices`: `/attendance/*` → `backend/modules/attendance/` & `features/owner/staff`, `features/staff/attendance`
  - `TenantTables`: `/branches/{branchId}/tables/*` → `backend/modules/tables/` & `features/owner/tables`
  - `TenantWifi`, `TenantWifiPackages`, `TenantWifiVouchers`, `TenantBranchWifi`: `/wifi/*`, `/branches/{branchId}/wifi/*` → `backend/modules/wifi/` & `features/owner/wifi`
  - `TenantSubscription`: `/subscription/*` → `backend/modules/subscription/` & `features/owner/subscription`
  - `TenantPrinters`, `TenantPrintConnectors`, `TenantPrintJobs`, `TenantPrintRoutes`: `/branches/{branchId}/print*` → `backend/modules/printing/` & `features/owner/settings`
  - `TenantGuestQr`, `TenantGuestOrders`, `TenantGuestBills`, `TenantGuestReceipts`, `TenantGuestRefundRequests`, `TenantGuestWifi`, `TenantGuestMedia`: `/guest/*` → `backend/modules/guest/` & `features/guest/*`

---

## 7. Risk List

1. **No local `.git` history**: Changes cannot be diffed via git; careful incremental verification after each move is essential.
2. **SSR/Hydration**: Moving `AppProviders` or `DirectionProvider` out of `__root.tsx` must not break `readLang()` server function or `DirectionProvider` hydration.
3. **TanStack Router codegen**: Moving page components out of `src/routes/` must keep `createFileRoute(...)` in `src/routes/` and never manually edit `src/routeTree.gen.ts`.
4. **Admin vs Tenant Auth separation**: Swagger defines distinct endpoints, commands, and token responses (`AdminTokenResponse` vs `TenantTokenResponse`), plus tenant-scoped `/t/{slug}/api/v1/...` paths. Mixing them would cause auth failures.
5. **Dual-mode (`demo` / `api` / `hybrid`)**: Fallback to Demo must never mask 401/403/400/404/409 errors or fake successful API mutations.
6. **Pre-existing unused-vars**: `eslint.config.js` disables `@typescript-eslint/no-unused-vars`, and `tsconfig.json` disables `noUncheckedIndexedAccess` — we must keep strict types in new `src/backend/` and `src/app/` code.

---

## 8. Baseline Verification Results

- **Bun Runtime**: `bun --version` → `1.4.5` (installed to `C:\Users\Gamal 2003\.bun\bin\bun.exe`)
- **Dependencies**: `bun install --frozen-lockfile` → **PASS** (exit code `0`, 520 packages installed from existing `bun.lock`)
- **Lint (`bun run lint` → `eslint .`)**: **FAIL** (exit code `1`)
  - Total: `2442 problems (2427 errors, 15 warnings)`
  - `2424` errors are `prettier/prettier` formatting mismatches across existing files (fixable with `--fix`).
  - `3` non-Prettier baseline errors:
    1. `src/components/app/DemoSwitcher.tsx:67:15` — `react-hooks/rules-of-hooks` (`useDemoSession` helper named with `use*` prefix called inside `go`)
    2. `src/routes/get-started.tsx:100:19` — `react-hooks/rules-of-hooks` (`useDataSnapshot` helper named with `use*` prefix called inside `setTimeout` callback)
    3. `src/routes/owner.tables.tsx:90:108` — `@typescript-eslint/no-unused-expressions`
- **Tests (`bun run test` → `vitest run`)**: **PASS** (exit code `0`)
  - `2` test files passed, `20` tests passed (`src/lib/demo/rules.test.ts`: 19 tests; `src/test/app-routing.test.tsx`: 1 test) in `5.63s`.
- **Production Build (`bun run build` → `vite build`)**: **PASS** (exit code `0`)
  - Client build: 3,722 modules transformed; SSR & Nitro Cloudflare worker output generated in `.output/`.
