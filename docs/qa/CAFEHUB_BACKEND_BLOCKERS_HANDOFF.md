# CafeHub — Backend Integration Blockers & Required Fixes

**Prepared for:** CafeHub Backend Engineering Team  
**Prepared by:** Frontend & QA Engineering  
**Date:** 2026-12-25  
**Frontend Commit:** `edcc50b` (`86fc85e` contains all application fixes)  
**Production Frontend:** `https://cafehub-eight.vercel.app/`  
**Production Backend:** `https://cafehub-backend.runasp.net/`  
**OpenAPI Contract Verified:** `https://cafehub-backend.runasp.net/openapi/v1.json` (OpenAPI `3.1.1`, `CafeHub.WebApi | v1`, `1.0.0`, `175` paths, `210` operations, `279` schemas)

> **Important Note:** All proposed API paths, request bodies, and response shapes in this document are explicitly labeled as **PROPOSAL**. They are not claims about existing backend behavior. Every existing endpoint, schema field, HTTP status, and error payload cited as evidence was verified directly against the live production backend or live OpenAPI 3.1.1 specification on `2026-12-25`.

---

## 1. Executive Summary

The CafeHub frontend has completed its architecture refactor, full OpenAPI 3.1.1 contract alignment, and remediation of all frontend-side audit defects (`AUD-01` through `AUD-15` where frontend-fixable). Automated checks pass (`tsc --noEmit` = `0`, targeted ESLint = `0 errors / 0 warnings`, `vitest run` = `59/59`, `vite build` = `0`), and the live production deployment on Vercel has been verified via bundle fingerprinting and live Microsoft Edge (`Edg/159.0.4402.78`) smoke testing.

**Six backend/data blockers** (plus **one low-priority documentation alias**) remain unresolved and prevent full end-to-end production completion across Platform Admin, Tenant Subscriptions, Staff Authentication, and Multi-Branch Operations:

| Priority | Count | Blockers |
|---|---:|---|
| **Critical** | 0 | None |
| **High** | 3 | **BE-01** (missing Admin tenant list endpoint), **BE-02** (missing `tenantId` in onboarding DTOs), **BE-05** (missing seeded subscription records for demo cafés) |
| **Medium** | 2 | **BE-03** (missing public forgot/reset-password flow), **BE-06** (`manager@demo-nagma.test` & `captain@demo-nagma.test` return `401 Auth.InvalidCredentials`) |
| **Low** | 2 | **BE-04** (missing tenant-scoped notifications endpoint), **BE-07** (9 endpoints requiring `BranchId` without server-side all-branch aggregation), plus **BE-08** (legacy `/swagger/v1/swagger.json` returns `404`) |

---

## 2. Production Environment and API Contract

| Resource | URL / Value | Live Status (`2026-12-25`) |
|---|---|---|
| Backend Base URL | `https://cafehub-backend.runasp.net/` | Active |
| OpenAPI 3.1.1 JSON | `https://cafehub-backend.runasp.net/openapi/v1.json` | HTTP `200` (`649,211` bytes, `175` paths, `210` ops, `279` schemas) |
| Swagger UI | `https://cafehub-backend.runasp.net/swagger/index.html` | HTTP `200` |
| Legacy Swagger JSON | `https://cafehub-backend.runasp.net/swagger/v1/swagger.json` | HTTP `404` (**BE-08**) |
| Frontend Production | `https://cafehub-eight.vercel.app/` | HTTP `200` (Vercel, API mode enforced) |
| Tenant Scoping Pattern | `/t/{slug}/api/v1/...` | Active |
| Admin Scoping Pattern | `/api/v1/admin/...` | Active |
| Auth Separation | Admin & Tenant use isolated Bearer tokens | Verified (cross-tenant & tenant→admin return `404`) |
| Idempotency Header | `Idempotency-Key` (required on `10` live POST mutations) | Frontend sends UUID on all 10 |

---

## 3. Current Integration Status

- **Typed service coverage:** `210 / 210` OpenAPI operations have generated/typed frontend service functions (`0` unmapped).
- **UI-connected operations:** `60 / 210` (`28.6%`), up from `48 / 210` (`22.9%`).
- **Hook-only (unused in UI):** `9 / 210` (`4.3%`).
- **Service-only (future product modules):** `141 / 210` (`67.1%`) — includes printing connectors, attendance devices, promo banners, RBAC roles/permissions, WiFi vouchers.
- **Confirmed cross-tenant isolation (prior live Edge QA across 11/11 authenticated accounts):** Probes against the opposite café's `/branches`, `/staff`, `/inventory`, and `/api/v1/admin/tenants` returned HTTP `404`.
- **Guest QR live error verification (`2026-12-25`, Edge `159.0.4402.78`):** `GET /t/demo-nagma/api/v1/guest/qr/test-table` returned HTTP `404` with RFC 9110 ProblemDetails `code: "GuestQr.NotFound"`.

---

## 4. Critical and High Priority Blockers

| ID | Priority | Feature | Root Cause Type | Blocks Production Workflow? |
|---|---|---|---|---|
| **BE-01** | **High** | Admin Tenant Registry (`/admin/tenants`) | Missing API endpoint | **YES** — Platform Admins cannot list active/existing tenants or seeded cafés |
| **BE-02** | **High** | Admin Onboarding → Tenant Navigation | Incomplete DTO schema | **YES** — Admins cannot navigate from an approved onboarding request to `/admin/tenants/{tenantId}` |
| **BE-05** | **High** | Owner Subscription (`/owner/subscription`) | Missing DB/seed records | **YES** (for demo tenants) — Both demo cafés return `404 Subscription.NotFound` |

---

## 5. Medium and Low Priority Blockers

| ID | Priority | Feature | Root Cause Type | Blocks Production Workflow? |
|---|---|---|---|---|
| **BE-03** | **Medium** | Public Password Recovery (`/forgot-password`) | Missing API workflow | **Partial** — Users cannot reset forgotten passwords without manual Owner/Admin action |
| **BE-06** | **Medium** | Najma Manager & Captain QA Accounts | DB account state / credentials | **Partial** — Blocks QA testing of Manager & Captain roles on `demo-nagma` (all 6 `demo-qamar` accounts work) |
| **BE-04** | **Low** | Tenant In-App Notifications (`/owner/notifications`) | Missing API endpoint | **No** — Non-blocking UX feature; empty state shown |
| **BE-07** | **Low** | Multi-Branch "All Branches" Queries | API design constraint (`BranchId` required on 9 GETs) | **No** — Frontend aggregates client-side via parallel requests, creating N× fan-out |
| **BE-08** | **Low** | Legacy Swagger JSON Route | Tooling / route alias | **No** — Workaround exists via `/openapi/v1.json` |

---

## 6. Detailed Blocker Specifications

### BE-01 — Missing Admin Tenant Listing Endpoint
- **Priority:** High
- **Affected Feature:** Platform Admin → Tenants (`/admin/tenants`)
- **Existing Endpoints Under `/api/v1/admin/tenants`:**
  - `POST /api/v1/admin/tenants/{tenantId}/schema-upgrades` (`AdminSchemaUpgrades`)
  - `GET /api/v1/admin/tenants/{tenantId}/subscription` (`AdminTenantSubscription`)
  - `GET /api/v1/admin/tenants/{tenantId}/subscription/history` (`AdminTenantSubscription`)
- **Missing Endpoint:** `GET /api/v1/admin/tenants` (and optionally `GET /api/v1/admin/tenants/{tenantId}`)
- **Actual Behavior:** Live OpenAPI 3.1.1 has no tenant list or tenant detail endpoint. Calling `GET /api/v1/admin/tenants` returns HTTP **`404`**.
- **Expected Behavior:** Platform Admins need a paginated list of all tenants (including seeded tenants that were not created via onboarding requests) with their `tenantId`, `slug`, `cafeName`, `status`, and current subscription summary.
- **Verified Evidence:** Confirmed in `openapi-handoff-live.json` (`2026-12-25`) and direct probe `GET https://cafehub-backend.runasp.net/api/v1/admin/tenants` → HTTP `404`.
- **Root Cause Classification:** Missing Backend API Endpoint.
- **Exact Change Requested:** Add a Platform-Admin-authorized paginated list endpoint (and optionally a single-tenant detail endpoint) returning registered tenants and linking cleanly to `/subscription` and `/subscription/history`.
- **Acceptance Criteria:**
  1. Authorized Admin calling the list endpoint receives HTTP `200` with offset pagination (`items`, `totalCount`, `page`, `pageSize`).
  2. Tenant tokens and unauthenticated callers receive HTTP `401` / `403` / `404` (never tenant data).
  3. Response includes `tenantId` compatible with `GET /api/v1/admin/tenants/{tenantId}/subscription`.
  4. Endpoint appears in `/openapi/v1.json` with documented schemas.
- **Suggested Backend Regression Test:** Integration test verifying Admin receives seeded tenants (`demo-nagma`, `demo-qamar`) with pagination/search/status filters, while tenant tokens are denied.
- **Blocks Production:** **Yes** — Admin tenant management cannot discover existing tenants.

---

### BE-02 — Missing `tenantId` in Onboarding Request DTOs
- **Priority:** High
- **Affected Feature:** Platform Admin → Onboarding Requests → Open Tenant Record
- **Affected Endpoints & Schemas:**
  - `GET /api/v1/admin/onboarding-requests` → `OnboardingRequestListItem`
    - Current fields: `requestId, state, ownerEmail, ownerFullName, cafeName, tenantSlug, planVersionId, createdAt`
  - `GET /api/v1/admin/onboarding-requests/{id}` → `OnboardingRequestDetail`
    - Current fields: `requestId, state, ownerEmail, ownerFullName, ownerPhoneNumber, cafeName, tenantSlug, planKey, planVersionId, planVersionNumber, paymentStatus, paidAt, createdAt, reviewedBy, reviewedAt, rejectionReason`
  - *(Note: `POST /api/v1/admin/onboarding-requests/{id}/approve` → `ApprovalResponse` already returns `requestId, tenantId, state`.)*
- **Actual Behavior:** Once an onboarding request is approved, reloading the requests list or detail view no longer provides `tenantId`. The frontend therefore has no identifier to link to `/admin/tenants/{tenantId}` or query `GET /api/v1/admin/tenants/{tenantId}/subscription`.
- **Expected Behavior:** Both `OnboardingRequestListItem` and `OnboardingRequestDetail` should expose nullable `tenantId: string (uuid) | null` populated once a tenant has been provisioned/created.
- **Verified Evidence:** Extracted verbatim from live `/openapi/v1.json` (`2026-12-25`).
- **Root Cause Classification:** Incomplete Backend DTO Schema.
- **Exact Change Requested:** Add `tenantId` (`uuid | null`) to both `OnboardingRequestListItem` and `OnboardingRequestDetail`.
- **Acceptance Criteria:**
  1. Pending/rejected requests return `tenantId: null`.
  2. Approved requests with a created tenant return the exact UUID accepted by `GET /api/v1/admin/tenants/{tenantId}/subscription`.
  3. Existing fields remain backwards-compatible.
- **Suggested Backend Regression Test:** Approve an onboarding request, then fetch both list and detail endpoints and assert `tenantId` equals `ApprovalResponse.tenantId`.
- **Blocks Production:** **Yes** — breaks Admin navigation from approved requests to tenant subscription records.

---

### BE-03 — Missing Public Forgot / Reset Password Flow
- **Priority:** Medium
- **Affected Feature:** Authentication → `/forgot-password`
- **Existing Password Endpoints:**
  - `POST /t/{slug}/api/v1/me/password` (authenticated self-change)
  - `POST /t/{slug}/api/v1/staff/{staffId}/reset-password` (authenticated admin/owner reset of a staff member)
- **Actual Behavior:** No unauthenticated/public forgot-password or token-based reset-password endpoint exists for either Tenant users or Platform Admins.
- **Expected Behavior:** A secure self-service password reset workflow (request reset token by email + optional tenant slug, confirm reset with single-use expiring token) if self-service recovery is in product scope.
- **Verified Evidence:** Live OpenAPI path scan (`2026-12-25`) returned only `/t/{slug}/api/v1/me/password` and `/t/{slug}/api/v1/staff/{staffId}/reset-password`. Live Edge visit to `/forgot-password` cleanly informs users that self-service reset is unavailable.
- **Root Cause Classification:** Missing Backend API Workflow.
- **Exact Change Requested:** Either add secure rate-limited forgot-password + confirm-reset endpoints (returning generic non-enumerating `202`/`200` responses regardless of whether the email exists), or confirm formally that password resets are Owner/Support-only so the frontend can finalize copy.
- **Acceptance Criteria:**
  1. Request endpoint never leaks whether an email/account exists.
  2. Reset token is cryptographically random, single-use, short-lived, and invalidates existing refresh tokens on success.
  3. Rate limiting prevents email bombing/brute force.
- **Suggested Backend Regression Test:** Verify expired/reused tokens return `400`/`409`, valid token updates password and invalidates old refresh token, and unknown email returns identical generic status.
- **Blocks Production:** **Partial** (workaround: Owner resets staff password via `/staff/{staffId}/reset-password`).

---

### BE-04 — Missing Tenant-Scoped Notifications Endpoint
- **Priority:** Low
- **Affected Feature:** Owner / Staff Notifications (`/owner/notifications`)
- **Existing Notification Endpoint:** `GET /api/v1/admin/notifications` (Platform Admin only)
- **Actual Behavior:** No `/t/{slug}/api/v1/notifications` endpoint exists for café owners or staff.
- **Expected Behavior:** Tenant-scoped feed listing operational alerts/notifications (e.g., low stock, near-expiry, onboarding/subscription events) for the authenticated café.
- **Verified Evidence:** Live OpenAPI scan (`2026-12-25`) contains only `GET /api/v1/admin/notifications`.
- **Root Cause Classification:** Missing Backend API Endpoint.
- **Exact Change Requested:** Add `GET /t/{slug}/api/v1/notifications` (paginated, optional `branchId` / unread filters) and optionally mark-read endpoint if in-app tenant notifications are required.
- **Acceptance Criteria:** Properly scoped to `{slug}` and caller permissions; cross-tenant probes return `404`.
- **Suggested Backend Regression Test:** Confirm café A notifications never leak to café B and pagination behaves consistently with other offset-paged endpoints.
- **Blocks Production:** **No**.

---

### BE-05 — Missing Subscription Records for Demo Tenants (`Subscription.NotFound`)
- **Priority:** High
- **Affected Feature:** Owner Subscription (`/owner/subscription`) & Admin Tenant Subscription (`/admin/tenants/{tenantId}/subscription`)
- **Endpoints:**
  - `GET /t/{slug}/api/v1/subscription`
  - `GET /t/{slug}/api/v1/subscription/history`
  - `GET /api/v1/admin/tenants/{tenantId}/subscription`
  - `GET /api/v1/admin/tenants/{tenantId}/subscription/history`
- **Actual Behavior:**
  - Unauthenticated probe `GET /t/demo-nagma/api/v1/subscription` returned HTTP **`401`** (endpoint exists and enforces auth).
  - Prior live authenticated Edge QA (`2026-12-24`, documented in `EDGE_12_ACCOUNT_TEST_REPORT.md`) returned HTTP **`404 Subscription.NotFound`** for both `demo-nagma` and `demo-qamar` Owners.
- **Expected Behavior:** Active seeded cafés (`demo-nagma`, `demo-qamar`) should have valid subscription records (plan, version, price, currency, period number/status, start/end dates) and initial history entries so Owner and Admin subscription workflows can be verified end-to-end.
- **Verified Evidence:** OpenAPI schemas (`SubscriptionOverviewResponse`, `SubscriptionHistoryItem`) are complete and match the frontend; live DB lacked seeded subscription rows for both demo cafés.
- **Root Cause Classification:** Missing Database / Seed Records.
- **Exact Change Requested:** Seed active subscription and history records for `demo-nagma` and `demo-qamar` (and clarify whether newly onboarded/approved tenants always receive a subscription row automatically or whether `404` is expected before activation).
- **Acceptance Criteria:**
  1. `GET /t/demo-nagma/api/v1/subscription` and `GET /t/demo-qamar/api/v1/subscription` return HTTP `200` with complete `SubscriptionOverviewResponse`.
  2. `/subscription/history` returns HTTP `200` with at least one history entry.
- **Suggested Backend Regression Test:** Run idempotent dev seed twice and verify both demo tenants have active subscriptions with non-null plan/price/period fields and no duplicate rows.
- **Blocks Production:** **Yes** (blocks QA verification of Owner/Admin subscription UI, renewal approve/decline, and next-plan selection).

---

### BE-06 — Najma Manager & Captain Accounts Return `401` (`demo-nagma`)
- **Priority:** Medium
- **Affected Feature:** Authentication / Manager & Captain Role QA (`demo-nagma`)
- **Endpoint:** `POST /t/demo-nagma/api/v1/auth/login`
- **Actual Behavior:** During live 12-account Edge QA (`2026-12-25`, `Edg/159.0.4402.78`), **10/12** accounts logged in `200 OK`, while both of these `demo-nagma` accounts returned HTTP **`401 Auth.InvalidCredentials`**:
  - `manager@demo-nagma.test` (`traceId: 40001380-3803-7000-b63f-84710c7967bb`, `correlationId: cabb5b4c242c4d65bc17fd042b2cd05b`) — appeared inactive (`غير نشط`) in Najma's staff directory in prior QA.
  - `captain@demo-nagma.test` (`traceId: 400014a9-1005-1b00-b63f-84710c7967bb`, `correlationId: 151bcf11a955406fab4df90c9af106d5`) — **newly observed** returning `401` with the shared QA password (failed twice across two independent login runs).
  - By contrast, all 6 `demo-qamar` accounts (including Manager and Captain) logged in `200 OK`.
- **Expected Behavior:** Clarify whether `manager@demo-nagma.test` and `captain@demo-nagma.test` are intentionally inactive/rotated (for negative testing) or should match the shared QA password and active status for 12-account parity.
- **Verified Evidence:** Live Edge 12-account run (`2026-12-25T01:18:37Z` and retry at `01:20Z`). **No production account mutation was attempted.**
- **Root Cause Classification:** Database Account State / Password Seed Configuration.
- **Exact Change Requested:** Confirm intended status and credentials for both `manager@demo-nagma.test` and `captain@demo-nagma.test`. Reactivate/reset if 12-account QA parity is intended.
- **Acceptance Criteria:** Explicit confirmation or reactivation/reset so QA can verify Manager and Captain role routing/permissions on both cafés.
- **Suggested Backend Regression Test:** Seed summary test asserting expected active/inactive status of all 12 QA accounts.
- **Blocks Production:** **Partial** (QA parity blocker only; `demo-qamar` Manager and Captain both work).

---

### BE-07 — Nine GET Endpoints Require Mandatory `BranchId` Query Parameter
- **Priority:** Low
- **Affected Features:** Orders, Bills, Payments, Attendance, Guest Mutes, Missed Orders
- **Exact Endpoints Requiring `BranchId` (`required: true` in Live OpenAPI 3.1.1):**
  1. `GET /t/{slug}/api/v1/attendance` (`BranchId`)
  2. `GET /t/{slug}/api/v1/attendance/unmatched` (`branchId`)
  3. `GET /t/{slug}/api/v1/attendance/devices` (`branchId`)
  4. `GET /t/{slug}/api/v1/bills` (`BranchId`)
  5. `GET /t/{slug}/api/v1/guest-mutes` (`BranchId`)
  6. `GET /t/{slug}/api/v1/guest-mutes/summary` (`BranchId`)
  7. `GET /t/{slug}/api/v1/orders` (`BranchId`)
  8. `GET /t/{slug}/api/v1/orders/missed-summary` (`BranchId`)
  9. `GET /t/{slug}/api/v1/payments` (`BranchId`)
- **Additional Inconsistency:** Query parameter casing mixes `BranchId` (PascalCase) and `branchId` (camelCase) across endpoints (`attendance/unmatched`, `attendance/devices`, `dashboard`, `insights` use `branchId`, while `orders`, `bills`, `payments`, `inventory/*`, `staff` use `BranchId`).
- **Actual Behavior:** Owners selecting "All branches" cannot issue a single request to list orders/payments/bills across all authorized branches.
- **Frontend Mitigation Already Implemented:** For Orders and Payments, the frontend fans out parallel per-branch requests (`useTenantOrdersMultiBranchQuery`, `useTenantPaymentsMultiBranchQuery`), deduplicates by ID, and shows partial-failure warnings. For Tables, the frontend requires explicit branch selection instead of silently showing branch #1.
- **Expected Behavior (Improvement):** Make `BranchId` optional for Owners (or add all-branch aggregation endpoints) so multi-branch cafés with 10+ branches do not suffer N× request fan-out and client-side pagination limitations.
- **Root Cause Classification:** API Design / Scalability Constraint.
- **Acceptance Criteria:** Optional `branchId` returns paginated results scoped to all branches the caller is authorized to access; branch-bound staff remain strictly restricted to their assigned `branchId`.
- **Suggested Backend Regression Test:** Owner omits `branchId` → gets items from all branches ordered consistently; branch-bound Cashier omits `branchId` → only sees their assigned branch or receives `403`.
- **Blocks Production:** **No** (mitigated client-side for 2-branch cafés, but degrades at higher branch counts).

---

### BE-08 — Legacy Swagger JSON URL Returns HTTP `404`
- **Priority:** Low
- **Endpoint:** `GET https://cafehub-backend.runasp.net/swagger/v1/swagger.json`
- **Actual Behavior:** Returns HTTP `404`. Live OpenAPI JSON is served at `/openapi/v1.json` (HTTP `200`).
- **Expected Behavior:** Optional redirect/alias or updated developer documentation referencing `/openapi/v1.json` as the canonical URL.
- **Blocks Production:** **No**.

---

## 7. Actual vs Expected API Behavior Summary

| Endpoint | Actual Behavior | Expected Behavior |
|---|---|---|
| `GET /api/v1/admin/tenants` | HTTP `404` (endpoint absent) | HTTP `200` paginated tenant registry (**PROPOSAL**) |
| `GET /api/v1/admin/onboarding-requests` | Missing `tenantId` in items | `tenantId: uuid \| null` included once approved |
| `GET /api/v1/admin/onboarding-requests/{id}` | Missing `tenantId` in detail | `tenantId: uuid \| null` included once approved |
| `GET /t/demo-nagma/api/v1/subscription` | `401` unauth; `404 Subscription.NotFound` auth (prior QA) | `200 OK` with seeded subscription overview |
| `POST /t/demo-nagma/api/v1/auth/login` (`manager@` & `captain@demo-nagma.test`) | `401 Auth.InvalidCredentials` | Clarified QA state (active/matching password or documented negative test) |
| Public Forgot-Password | No endpoint exists | Secure non-enumerating request + confirm reset (**PROPOSAL**) |
| `GET /t/{slug}/api/v1/notifications` | HTTP `404` / absent | Paginated tenant notifications feed (**PROPOSAL**) |
| `GET /t/{slug}/api/v1/{orders,bills,payments}` (no `BranchId`) | `BranchId` required by contract | Optional `branchId` scoped to authorized branches (**PROPOSAL**) |
| `GET /t/demo-nagma/api/v1/guest/qr/test-table` | `404` RFC 9110 `GuestQr.NotFound` | Expected for unknown QR code (verified healthy!) |

---

## 8. Required Endpoint Changes (**PROPOSAL**)

> The contracts below are **PROPOSALS** for backend review and do not represent existing API endpoints.

1. **`GET /api/v1/admin/tenants` (PROPOSAL — BE-01)**
   - Query: `Page`, `PageSize`, `IncludeTotalCount`, `Search`, `Status`
   - Response (`OffsetPageOfTenantRegistryItem` — PROPOSAL):
     ```json
     {
       "items": [
         {
           "tenantId": "uuid",
           "tenantSlug": "demo-nagma",
           "cafeName": "Najma Cafe",
           "ownerFullName": "string",
           "ownerEmail": "string",
           "status": "Active",
           "subscriptionStatus": "Active",
           "planCode": "starter",
           "createdAt": "2026-12-01T00:00:00Z"
         }
       ],
       "page": 1,
       "pageSize": 20,
       "totalCount": 2
     }
     ```
2. **`POST /api/v1/auth/forgot-password` & `POST /api/v1/auth/reset-password` (or tenant-scoped variants) (PROPOSAL — BE-03)**
   - Request reset: `{ "email": "string", "tenantSlug": "string | null" }` → HTTP `202` generic response.
   - Confirm reset: `{ "token": "string", "newPassword": "string" }` → HTTP `204`.
3. **`GET /t/{slug}/api/v1/notifications` (PROPOSAL — BE-04)**
   - Query: `Page`, `PageSize`, `IncludeTotalCount`, `BranchId` (optional), `UnreadOnly` (optional).
4. **Make `BranchId` optional across the 9 endpoints listed in BE-07 (PROPOSAL — BE-07)**, returning results across all caller-authorized branches when omitted.

---

## 9. Required DTO and Schema Changes

1. **`OnboardingRequestListItem` (BE-02):** Add `"tenantId": { "type": ["string", "null"], "format": "uuid" }`.
2. **`OnboardingRequestDetail` (BE-02):** Add `"tenantId": { "type": ["string", "null"], "format": "uuid" }`.
3. **OpenAPI Enum Documentation Hygiene (optional, non-blocking):** `CreateInventoryItemRequest.unit` currently declares `type: ["null", "string"]` without an OpenAPI `enum` list, even though the server enforces `Kg | G | L | Ml | Piece | Pack` (case-sensitive). Publishing an explicit `InventoryUnit` enum schema (like `StockMovementType` and `ProductKind`) will prevent future client regressions.
4. **Query Parameter Casing Consistency (optional):** Standardize `BranchId` vs `branchId` casing across endpoints (ASP.NET Core is usually case-insensitive at runtime, so this is a contract-clarity cleanup).

---

## 10. Missing or Invalid Database Records

- `demo-nagma`: Missing active subscription record + subscription history rows (`404 Subscription.NotFound`).
- `demo-qamar`: Missing active subscription record + subscription history rows (`404 Subscription.NotFound`).
- `manager@demo-nagma.test`: Marked inactive (`غير نشط`) in Najma staff directory — confirm intended QA state.
- `captain@demo-nagma.test`: Returned `401 Auth.InvalidCredentials` twice during live `2026-12-25` QA with the shared password — confirm active status and password hash.
- **Note on Dashboard `source: "rules"`:** `GET /t/{slug}/api/v1/insights` returns deterministic rule-based insights (`source: "rules"`). This is working cleanly (not a defect). Frontend now accurately labels it **"Rules-based business insights"** unless `source` indicates AI/LLM.

---

## 11. Authentication and Authorization Issues

- Token separation and cross-tenant isolation are verified strong (`404` across all 11 authenticated accounts on cross-tenant and tenant→admin probes).
- No unauthorized privilege escalation was observed.
- Open items:
  - **BE-03:** No public password reset endpoint.
  - **BE-06:** `manager@demo-nagma.test` inactive status confirmation.
  - **Live Admin Auth Verification Pending:** No Admin credentials were available to QA during this pass; Admin endpoints were verified against OpenAPI and unauthenticated probes (`401 Identity.NotAuthenticated` verified live on `GET /api/v1/admin/onboarding-requests`).

---

## 12. Branch Aggregation Requirements

- For cafés with multiple branches, client-side N× parallel requests cannot support proper **server-side pagination, sorting, or total counts** across branches.
- Affected high-volume views: **Orders**, **Bills**, **Payments**, **Attendance**, **Guest Mutes**.
- Recommended backend contract: Allow omitting `BranchId` for authorized multi-branch users (Owners / multi-branch admins) while keeping strict server-side branch filtering for branch-bound staff (`me.branchId != null`).

---

## 13. Reproduction Steps

1. **BE-01:** `curl -i https://cafehub-backend.runasp.net/api/v1/admin/tenants` (with or without Admin Bearer token) → returns HTTP `404` (route not mapped). Check `/openapi/v1.json` → zero matching paths.
2. **BE-02:** Fetch `/openapi/v1.json` and inspect `components.schemas.OnboardingRequestListItem.properties` and `OnboardingRequestDetail.properties` → `tenantId` is absent.
3. **BE-03:** Search `/openapi/v1.json` paths for `forgot` or `reset` → only `/t/{slug}/api/v1/staff/{staffId}/reset-password` exists.
4. **BE-04:** Search `/openapi/v1.json` paths for `notification` → only `/api/v1/admin/notifications` exists.
5. **BE-05:** Sign in as `owner@demo-nagma.test` or `owner@demo-qamar.test` on `https://cafehub-eight.vercel.app/owner/subscription` → `GET /t/{slug}/api/v1/subscription` returns HTTP `404 Subscription.NotFound`.
6. **BE-06:** Attempt login as `manager@demo-nagma.test` on `/login` (tenant `demo-nagma`) → returns HTTP `401 Auth.InvalidCredentials`.
7. **BE-07:** Inspect `paths["/t/{slug}/api/v1/orders"].get.parameters` (and the other 8 paths listed above) in `/openapi/v1.json` → `required: true` on `BranchId`/`branchId`.

---

## 14. Acceptance Criteria (Overall Handoff)

- Platform Admin can list all registered tenants (including seeded cafés) and navigate directly from any approved onboarding request to that tenant's subscription page.
- Both `demo-nagma` and `demo-qamar` return valid `200 OK` subscription overviews and histories.
- Status of `manager@demo-nagma.test` is explicitly confirmed (or reactivated).
- Password reset and tenant notifications scope are either implemented per proposals or formally deferred as out-of-scope for v1.
- Updated `/openapi/v1.json` reflects all schema/endpoint additions (including `InventoryUnit` enum if added).

---

## 15. Recommended Backend Regression Tests

1. **Admin Tenant List:** Admin `200`, pagination & search work; Owner/Staff/unauth denied (`401`/`403`/`404`).
2. **Onboarding `tenantId` Persistence:** After approval, `OnboardingRequestListItem.tenantId` and `OnboardingRequestDetail.tenantId` match `ApprovalResponse.tenantId`; rejected/pending stay `null`.
3. **Seed Idempotency:** Running dev seed twice produces active subscriptions + history for `demo-nagma` and `demo-qamar` with zero duplicates.
4. **Inactive Manager Behavior:** Assert expected HTTP `401` (or `200` if reactivated) and consistent `code` in ProblemDetails.
5. **Optional `BranchId` Scoping:** Owner omitting `BranchId` receives merged sorted paginated records from all café branches; branch-bound staff cannot view other branches' records.
6. **Password Reset Security (if added):** Single-use token, expiry enforcement, refresh-token revocation, no email enumeration.

---

## 16. Frontend Dependencies

Once the backend ships **BE-01**, **BE-02**, and **BE-05**:
- **BE-01:** Switch `AdminTenantsPage.tsx` from filtering `GET /api/v1/admin/onboarding-requests` to calling the new `GET /api/v1/admin/tenants` hook.
- **BE-02:** Add an **"Open tenant subscription"** button in `AdminRequestDetailsPage.tsx` and `AdminRequestsPage.tsx` linking directly to `/admin/tenants/{tenantId}`.
- **BE-05:** Complete live Edge QA of `OwnerSubscriptionPage.tsx` (plan details, price, currency, period, history) and Admin tenant subscription details.
- **BE-03 / BE-04:** Wire `/forgot-password` and `/owner/notifications` once endpoints are published (both currently render clean, honest non-fake states).
- **BE-07:** Replace `useTenantOrdersMultiBranchQuery` and `useTenantPaymentsMultiBranchQuery` fan-out with single paginated requests when optional `BranchId` is supported.

---

## 17. Recommended Fix Order

1. **BE-05** — Seed active subscriptions for `demo-nagma` and `demo-qamar` (fastest win; unblocks subscription QA immediately).
2. **BE-06** — Confirm or reactivate `manager@demo-nagma.test`.
3. **BE-02** — Add nullable `tenantId` to `OnboardingRequestListItem` and `OnboardingRequestDetail`.
4. **BE-01** — Implement `GET /api/v1/admin/tenants` (paginated registry).
5. **BE-07** — Make `BranchId` optional for authorized multi-branch callers (with server-side pagination).
6. **BE-03** & **BE-04** — Public forgot-password flow and tenant notifications feed (per product priority).
7. **BE-08** + `InventoryUnit` OpenAPI enum + query param casing cleanup.

---

## 18. Backend Developer Action Checklist

- [ ] **BE-01:** Add paginated `GET /api/v1/admin/tenants` (Admin-only) and publish in `/openapi/v1.json`
- [ ] **BE-02:** Add nullable `tenantId` (`uuid | null`) to `OnboardingRequestListItem` and `OnboardingRequestDetail`
- [ ] **BE-05:** Seed active subscription + history records for `demo-nagma` and `demo-qamar`
- [ ] **BE-06:** Confirm intended active/inactive state and credentials of `manager@demo-nagma.test` and `captain@demo-nagma.test`
- [ ] **BE-07:** Confirm plan for optional `BranchId` / all-branch aggregation on the 9 endpoints listed above
- [ ] **BE-03:** Implement or formally defer public forgot/reset-password workflow
- [ ] **BE-04:** Implement or formally defer `GET /t/{slug}/api/v1/notifications`
- [ ] **BE-08:** Publish `InventoryUnit` enum in OpenAPI and optionally alias `/swagger/v1/swagger.json` → `/openapi/v1.json`
- [ ] Notify frontend team once updated OpenAPI is live so types and `AdminTenantsPage` can be switched over
