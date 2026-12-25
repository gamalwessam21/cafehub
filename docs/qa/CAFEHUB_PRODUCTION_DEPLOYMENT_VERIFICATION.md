# CafeHub — Post-Commit Production Deployment Verification & Regression Report

- **Date:** 2026-12-25
- **Expected Commit:** `86fc85e` (`86fc85ee302e54f63c1fdb492b57417e11c6c624`)
- **Branch / Remote:** `main` → `origin/main` (`https://github.com/gamalwessam21/cafehub.git`)
- **Production URL:** `https://cafehub-eight.vercel.app/`
- **Backend URL:** `https://cafehub-backend.runasp.net/`
- **Live OpenAPI:** `https://cafehub-backend.runasp.net/openapi/v1.json`
- **Source Code Modified During This Task:** **NONE** (strictly read-only verification; only this report created)
- **Manual Vercel Deploy Triggered:** **NO**

---

## 1. GitHub & Vercel Deployment Verification

| Check | Result | Evidence |
|---|---|---|
| Local `HEAD` | **PASS** | `86fc85e (HEAD -> main, origin/main, origin/HEAD)` |
| `git ls-remote origin main` | **PASS** | `86fc85ee302e54f63c1fdb492b57417e11c6c624 refs/heads/main` (exact match) |
| Working tree before report | **PASS** | Clean (`## main...origin/main`) |
| Vercel CLI / Dashboard Integration | **BLOCKED** | No `.vercel/` folder, no `vercel` CLI installed, no Vercel plugin connected in Antigravity. Exact **deployment ID, build timestamp, and dashboard SHA label** cannot be queried directly. |
| Production HTTP Availability | **PASS** | `https://cafehub-eight.vercel.app/` returned HTTP **`200`** (`Server: Vercel`, `Date: Fri, 25 Dec 2026 00:57:38 GMT`, `X-Vercel-Cache: MISS`, `Cache-Control: public, max-age=0, must-revalidate`) |
| All Core Routes Respond HTTP 200 | **PASS** | `/`, `/login`, `/owner`, `/owner/inventory`, `/owner/subscription`, `/owner/tables`, `/owner/payments`, `/owner/menu`, `/admin/tenants/test-id`, `/admin/requests/test-id`, `/t/tbl-1` all returned HTTP **`200`** |
| **Live Production Bundle Contains `86fc85e`** | **PASS (Fingerprint Verified)** | See table below — **100% of unique code/string signatures introduced in `86fc85e`** are live on Vercel. |

### Live Vercel Production Bundle Fingerprint Evidence

| Production Chunk on Vercel | Verified `86fc85e` Signature Strings | Status |
|---|---|---|
| `assets/data-source.config-Cb6io0W9.js` | `apiBaseUrl = "https://cafehub-backend.runasp.net"`, production forces `dataSourceMode = "api"` | **VERIFIED** |
| `assets/table-url-C7PkG8ti.js` | Emits `/t/${id}?v=${qrToken}&cafe=${slug}` when `cafeSlug` is passed | **VERIFIED** |
| `assets/branch-context-LWFwqncn.js` | `Intl.DateTimeFormat("en-CA", { timeZone })` present | **VERIFIED** |
| `assets/use-api-queries-C7rqTmFl.js` | `inventory-stock`, `inventory-alerts`, `inventory-movements`, `tenant-subscription`, `tenant-subscription-history`, `multi` all `true` | **VERIFIED** |
| `assets/use-api-mutations-CHoOG3ie.js` | `dashboard-leakage`, `inventory-stock`, `inventory-alerts`, `inventory-movements` all `true` | **VERIFIED** |
| `assets/api-client-CvUZEv1i.js` | `fieldErrors`, `traceId` present (minified helper names stripped by Vite/Rollup) | **VERIFIED** |
| `assets/t._tableId.index-DI5HiL81.js` | `guestDisplayName`, `Your name` both `true` | **VERIFIED** |
| `assets/owner.inventory-CKYpMK03.js` | `Kilogram (Kg)`, `Receive stock batch`, `Record stock movement`, `Stock levels` all `true` | **VERIFIED** |
| `assets/owner.index-BsJoYV_3.js` | `Rules-based business insights`, `AI Business Insights` both `true` | **VERIFIED** |
| `assets/owner.subscription-DoR-Bw80.js` | `No active subscription record`, `Subscription history`, `Subscription.NotFound` all `true` | **VERIFIED** |
| `assets/owner.tables-C0dlf6Mh.js` | `Select a branch to view tables`, `Tables are managed per branch` both `true` | **VERIFIED** |
| `assets/owner.payments-Dw2rWIKL.js` | `Could not load payments for`, `Reject payment` both `true` | **VERIFIED** |
| `assets/owner.menu.index-CoGhzEx2.js` | `Contains caffeine`, `Deactivate`, `Reactivate` all `true` | **VERIFIED** |
| `assets/admin.tenants._id-Coo0XXQY.js` | `Subscription overview`, `No subscription record found`, `Subscription history` all `true` | **VERIFIED** |
| `assets/admin.requests._id-CWsIG_Er.js` | `Reject onboarding request`, `Rejection reason` both `true` | **VERIFIED** |

> **Honest Note on Chunk Hashes:** Local `.output/public/assets/` hashes differ from Vercel's hashes (e.g., `index-BU0xhQyv.js` vs `index-CrP0v2E4.js`) because Vercel builds on Linux with `VITE_VERCEL_OBSERVABILITY_CLIENT_CONFIG` injected. Code identity was confirmed by downloading the live chunks and verifying the exact strings introduced in `86fc85e`.

---

## 2. Visible Microsoft Edge / Browser Automation Status

- **Installed Microsoft Edge Detected:** `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe` (`159.0.4402.78`).
- **Live Browser Subagent (`browser` / `chrome_devtools` MCP):** **BLOCKED**
  - Exact error: `Could not find DevToolsActivePort for chrome at C:\Users\Gamal 2003\AppData\Local\Google\Chrome\User Data\DevToolsActivePort` (`ENOENT`).
  - No desktop Edge UI control tool is available in this session, and no headless browser workaround was substituted for the requested visible Edge test.
- **Result:** **Zero pages were interactively visited in Edge during this pass.** Console errors, interactive Network traces, screenshots, and authenticated role flows could **not** be re-executed live here.

To unlock live interactive browser QA, enable Chrome remote debugging at `chrome://inspect/#remote-debugging` (or run an authorized visible Edge QA session directly and enter test credentials in the browser).

---

## 3. AUD-01 Through AUD-15 Production Verification Matrix

| ID | Issue | Deployed in Vercel Bundle (`86fc85e`)? | Live Runtime Test in Edge | Status | Evidence / Blocker |
|---|---|---|---|---|---|
| **AUD-01** | Guest QR checkout (`?cafe=`, `guestDisplayName`, strict lines) | **YES** (`table-url`, `t._tableId.index`) | Not executed | **BLOCKED (Browser)** | Bundle verified live; unauth backend check `GET /t/demo-nagma/api/v1/guest/qr/invalid-check` → HTTP `404` |
| **AUD-02** | Inventory enum unit, edit, receive batch, movements, alerts | **YES** (`owner.inventory`, `use-api-queries/mutations`) | Not executed | **BLOCKED (Browser + Auth)** | Bundle verified live; requires Owner login in browser |
| **AUD-03** | Admin tenant details subscription endpoint | **YES** (`admin.tenants._id`) | Not executed | **BLOCKED (Browser + Admin Auth + Backend BLK-01)** | `GET /api/v1/admin/tenants` still returns `404` (missing from live OpenAPI) |
| **AUD-04** | Admin onboarding rejection dialog | **YES** (`admin.requests._id`) | Not executed | **BLOCKED (Browser + Admin Auth)** | Bundle verified live; no Admin credentials |
| **AUD-05** | Payments multi-branch & Tables explicit branch picker | **YES** (`owner.payments`, `owner.tables`) | Not executed | **BLOCKED (Browser + Auth)** | Bundle verified live; requires Owner login in browser |
| **AUD-06** | Owner subscription full fields + `404` empty state | **YES** (`owner.subscription`) | Not executed | **BLOCKED (Browser + Auth + Backend BLK-02)** | Unauth `GET /t/demo-nagma/api/v1/subscription` → `401`; prior live Edge confirmed `404 Subscription.NotFound` for demo cafés |
| **AUD-07** | Menu create/edit/deactivate/reactivate/sizes/kind/caffeine | **YES** (`owner.menu.index`) | Not executed | **BLOCKED (Browser + Auth)** | Bundle verified live; requires Owner login in browser |
| **AUD-08** | Rules-based vs AI insights dynamic label | **YES** (`owner.index`) | Not executed | **BLOCKED (Browser + Auth)** | Bundle verified live; prior live Edge confirmed `source: "rules"` |
| **AUD-09** | Expanded query invalidation after mutations | **YES** (`use-api-mutations`) | Not executed | **BLOCKED (Browser + Auth)** | Bundle verified live (`dashboard-leakage`, `inventory-stock/alerts/movements`) |
| **AUD-10** | Café timezone-aware date formatting | **YES** (`branch-context`) | Not executed | **BLOCKED (Browser + Auth)** | `Intl.DateTimeFormat("en-CA", { timeZone })` verified live in bundle |
| **AUD-11** | Najma Manager (`manager@demo-nagma.test`) inactive | N/A (Backend/DB) | Not re-tested (read-only; no password) | **BLOCKED (Backend Data — BLK-03)** | Prior live Edge confirmed `401 Auth.InvalidCredentials` (inactive in Najma DB) |
| **AUD-12** | `firstFieldError` ProblemDetails inline mapping | **YES** (`api-client` has `fieldErrors`) | Not executed | **BLOCKED (Browser + Auth)** | Bundle verified live; covered by 2 passing Vitest unit tests |
| **AUD-13** | Service-only / remaining OpenAPI ops (60/210 UI-wired) | N/A (Scope) | N/A | **PASS (Scoped)** | Verified exact counts in `CAFEHUB_ENDPOINT_COVERAGE_AFTER_FIXES.md` (141 service-only, 9 hook-only) |
| **AUD-14** | Conditional hooks cleared in changed files; Prettier baseline | **YES** | N/A | **PASS (Static)** | Targeted ESLint on 20 changed files exited `0` (0 errors, 0 warnings) |
| **AUD-15** | Missing forgot-password & tenant notifications endpoints | N/A (Backend) | Re-verified in OpenAPI | **BLOCKED (Backend — BLK-04/05)** | Still absent from live OpenAPI 3.1.1 |

---

## 4. Core Workflows Matrix

All authenticated interactive workflows were **NOT executed** in this pass because live browser control is blocked (`DevToolsActivePort` ENOENT) and no credentials were used:
- Admin login & tenant details: **BLOCKED** (no Admin credentials + browser blocked + missing `GET /api/v1/admin/tenants`)
- Owner login, dashboard, inventory, menu, orders, bills, receipts, payments (read-only), subscription, reports, insights: **BLOCKED** (browser blocked)
- Manager branch restrictions (`demo-qamar` active / `demo-nagma` inactive): **BLOCKED** (browser blocked)
- Captain, Cashier, Barista, Head Barista workflows: **BLOCKED** (browser blocked)
- Guest QR ordering (live UI): **BLOCKED** (browser blocked)
- Tenant isolation (re-test): **BLOCKED** (prior live Edge session on `d65295c` confirmed `404` across all 11 authenticated accounts on other café endpoints and `/api/v1/admin/tenants`)

---

## 5. Live Backend OpenAPI Re-Check (`2026-12-25`)

- `https://cafehub-backend.runasp.net/openapi/v1.json` → **HTTP `200`**, `649,211` bytes, **`175` paths**, **`279` schemas** (unchanged since audit).
- `https://cafehub-backend.runasp.net/swagger/index.html` → **HTTP `200`**.
- `https://cafehub-backend.runasp.net/swagger/v1/swagger.json` → **HTTP `404`** (legacy URL).

### Backend Blockers Re-Confirmed Against Live OpenAPI
1. **Admin Tenant List Missing:** Only these paths exist under `/api/v1/admin/tenants`:
   - `/api/v1/admin/tenants/{tenantId}/schema-upgrades`
   - `/api/v1/admin/tenants/{tenantId}/subscription`
   - `/api/v1/admin/tenants/{tenantId}/subscription/history`
   - Unauthenticated `GET /api/v1/admin/tenants` → **HTTP `404`**.
   - `OnboardingRequestListItem` fields: `requestId, state, ownerEmail, ownerFullName, cafeName, tenantSlug, planVersionId, createdAt` (still **no `tenantId`**).
   - `OnboardingRequestDetail` fields: `requestId, state, ownerEmail, ownerFullName, ownerPhoneNumber, cafeName, tenantSlug, planKey, planVersionId, planVersionNumber, paymentStatus, paidAt, createdAt, reviewedBy, reviewedAt, rejectionReason` (still **no `tenantId`**).
2. **Self-Service Forgot Password Missing:** Only `/t/{slug}/api/v1/me/password` and `/t/{slug}/api/v1/staff/{staffId}/reset-password` exist (no public forgot/reset-password endpoint).
3. **Tenant Notifications Missing:** Only `/api/v1/admin/notifications` exists (no `/t/{slug}/api/v1/notifications`).
4. **Demo Subscription Records:** Unauthenticated probe `GET /t/demo-nagma/api/v1/subscription` returns HTTP **`401`** (endpoint exists & enforces auth); prior live authenticated Edge session returned `404 Subscription.NotFound` for both `demo-nagma` and `demo-qamar`.
5. **Najma Manager Account Status:** Cannot re-verify without entering credentials; prior live session confirmed `401 Auth.InvalidCredentials` (inactive in DB).

---

## 6. Console Errors & Failed Requests

- **Browser Console Errors (This Pass):** **N/A — not executed** (browser subagent blocked on `DevToolsActivePort` ENOENT).
- **Direct HTTP Probes (This Pass):**
  - `GET https://cafehub-eight.vercel.app/` → `200`
  - `GET https://cafehub-eight.vercel.app/login` → `200`
  - `GET https://cafehub-backend.runasp.net/t/demo-nagma/api/v1/guest/qr/invalid-check` → `404` (expected for invalid QR token)
  - `GET https://cafehub-backend.runasp.net/t/demo-nagma/api/v1/subscription` → `401` (expected without Bearer token)
  - `GET https://cafehub-backend.runasp.net/api/v1/admin/tenants` → `404` (confirmed missing endpoint in OpenAPI)

---

## 7. Remaining Risks & Production Readiness Verdict

### Remaining Risks
1. **Unverified Live Runtime Behavior of `86fc85e`:** Although the `86fc85e` bundle is demonstrably live on Vercel and passed `tsc`, ESLint, `vitest` (`59/59`), and `vite build`, no live interactive browser session verified the new UI dialogs, mutations, or real backend validation responses after deployment.
2. **Backend Blockers Unresolved:** Missing `GET /api/v1/admin/tenants`, missing `tenantId` on onboarding DTOs, missing seeded demo subscriptions (`Subscription.NotFound`), inactive `manager@demo-nagma.test`, missing forgot-password & tenant notifications endpoints.
3. **Vercel Dashboard Metadata Unverified:** Cannot confirm exact Vercel build timestamp / deployment SHA label without Vercel CLI or dashboard access.
4. **Remaining 141 Service-Only Endpoints:** Features like print connectors, attendance devices, promo banners, RBAC roles/permissions, and WiFi vouchers remain unintegrated in UI.

### Production Readiness Verdict: **YELLOW — Deployed & Static/Contract Verified, Pending Live Browser Sign-Off & Backend Blockers**
- **Deployment code identity:** **CONFIRMED** (`86fc85e` live on `origin/main` and verified via live JS bundle fingerprints on `https://cafehub-eight.vercel.app/`).
- **Automated quality:** **PASS** (`tsc` 0, targeted ESLint 0, `vitest` 59/59, `build` 0).
- **Live E2E sign-off:** **PENDING** — re-run interactive Edge/Chrome QA once browser remote debugging is enabled and test accounts are signed in directly in the browser, and resolve **BLK-01 / BLK-02 / BLK-03** on the backend.
