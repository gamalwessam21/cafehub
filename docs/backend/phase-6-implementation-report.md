# Phase 6 — CRUD, Mutations & Business Workflows Report

## Summary
- Created `src/backend/query/use-api-mutations.ts` with typed TanStack Query mutation hooks covering **Branches, Menu Categories/Products/Imports, Order Lifecycle, Bills/Payments/Refunds, Inventory, Staff, Attendance, and Guest Mutes** (`tenant`-authenticated).
- Wired live **`Accept Order`** mutation (`useAcceptOrderMutation`) into `OwnerOrdersPage.tsx` and `StaffDashboardPage.tsx` with pending/success/error states and cross-role cache invalidation (`orders`, `dashboard`).
- Wired live branch-scoped tables into `OwnerTablesPage.tsx` (`useTenantBranchesQuery` + `useTenantTablesQuery`).
- Added `src/backend/workflows.test.ts` testing all **6 cross-role workflows (A–F)** against mocked `fetch` responses with strict Admin/Tenant/Public auth-scope verification.
- Updated `docs/backend/api-coverage-matrix.md` to **`37 / 210` (`17.6%`)** UI-integrated operations; **`173 / 210`** remain typed `Service only`.

## Cross-Role Workflows Tested (Mocked HTTP)
- **Workflow A**: Guest → Staff → Owner order lifecycle (`public` Guest calls never carry Bearer token; Staff/Owner calls carry `tenant` token).
- **Workflow B**: Owner Menu Management → Guest menu retrieval.
- **Workflow C**: Owner Inventory Movement.
- **Workflow D**: Staff Attendance Scan → Owner History.
- **Workflow E**: Cash Payment Recording & Refund Status Update.
- **Workflow F**: Onboarding Submission → Admin List & Approve (isolated `admin` token).
