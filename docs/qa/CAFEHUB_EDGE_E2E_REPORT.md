# CafeHub — Live Microsoft Edge E2E Verification Report

- **Test Date:** 2026-12-25 (`01:07 UTC` / `03:07 EET`)
- **Production URL:** `https://cafehub-eight.vercel.app/`
- **GitHub `origin/main` Commit:** `edcc50b` (application code fixes from `86fc85e`)
- **Browser Used:** **Real visible Microsoft Edge `Edg/159.0.4402.78`** (maximized, `--auto-open-devtools-for-tabs`, isolated QA profile inside scratch directory — user's normal Edge profile was **never** touched or modified)
- **Driver:** Direct Chrome DevTools Protocol (`ws://127.0.0.1:9222`) via Node 24 native WebSocket capturing real `Runtime.consoleAPICalled`, `Runtime.exceptionThrown`, `Log.entryAdded`, and `Network.responseReceived` + response bodies
- **Secrets Policy:** Zero passwords, cookies, JWTs, or `Authorization` headers logged, collected, or written

---

## 1. E2E Test Totals

| Result | Count | Notes |
|---|---:|---|
| **PASS** | **8** | T01, T02, T03, T04, T05, T06, T07, T08 |
| **FAIL** | **2** | T09, T10 — Unauth guard UI passes, **but** `AdminLayout.tsx:18` fires `GET /api/v1/admin/onboarding-requests` (`401`) outside `<RoleGate>` (**FE-01**, Low severity) |
| **BLOCKED** | **8** | Authenticated Owner, Manager, Captain, Cashier, Barista, Head Barista, Admin, and live valid QR checkout tests (no passwords available in authorized context; **never** requested in chat) |
| **NOT RUN** | **0** | All feasible unauthenticated/public tests executed |

---

## 2. Live Edge E2E Test Matrix

| Test ID | Page / Workflow | Role | Final URL | Dir / Lang | Broken Imgs | Overflow | Console / Exceptions | API Network Observed | Result |
|---|---|---|---|---|---:|---|---|---|---|
| **T01** | Landing page, full scroll, AR RTL ↔ EN LTR toggle, no Demo Plan | Public | `/` | `rtl`/`ar` → `ltr`/`en` → `rtl`/`ar` | 0 | No | 0 errors / 0 exceptions | None | **PASS** |
| **T02** | Login form empty, no Demo accounts, password toggle, Admin/Tenant tabs, Forgot & Register links | Public | `/login` | `rtl`/`ar` | 0 | No | 0 errors / 0 exceptions | None | **PASS** |
| **T03** | Forgot Password honest unavailable state (no fake email sent) | Public | `/forgot-password` | `rtl`/`ar` | 0 | No | 0 errors / 0 exceptions | None | **PASS** |
| **T04** | Get Started 4-step registration wizard, no Demo Plan | Public | `/get-started` | `rtl`/`ar` | 0 | No | 0 errors / 0 exceptions | None on step 1 | **PASS** |
| **T05** | **AUD-01:** Guest QR with `?cafe=demo-nagma` reads slug from URL & calls backend | Guest | `/t/test-table?v=invalid-token-qa&cafe=demo-nagma` | `rtl`/`ar` | 0 | No | 2 expected network `404` logs / 0 JS exceptions | `GET .../guest/qr/test-table` (`404 GuestQr.NotFound`), `GET .../guest/qr/test-table/menu` (`404 GuestQr.NotFound`) | **PASS** |
| **T06** | **AUD-01:** Guest QR without `?cafe=` shows explicit missing-slug error (0 API calls) | Guest | `/t/test-table?v=invalid-token-qa` | `rtl`/`ar` | 0 | No | 0 errors / 0 exceptions | None | **PASS** |
| **T07** | Owner unauthenticated route guard | Unauth | `/owner` | `rtl`/`ar` | 0 | No | 0 errors / 0 exceptions | None | **PASS** |
| **T08** | Staff unauthenticated route guard | Unauth | `/staff` | `rtl`/`ar` | 0 | No | 0 errors / 0 exceptions | None | **PASS** |
| **T09** | Admin tenant details unauthenticated guard (`AUD-03`) | Unauth | `/admin/tenants/00000000-...` | `rtl`/`ar` | 0 | No | 1 `401` network log / 0 JS exceptions | `GET /api/v1/admin/onboarding-requests` → **`401 Identity.NotAuthenticated`** | **FAIL** *(minor leak: FE-01)* |
| **T10** | Admin request details unauthenticated guard (`AUD-04`) | Unauth | `/admin/requests/00000000-...` | `rtl`/`ar` | 0 | No | 1 `401` network log / 0 JS exceptions | `GET /api/v1/admin/onboarding-requests` → **`401 Identity.NotAuthenticated`** | **FAIL** *(minor leak: FE-01)* |
| **A01** | Admin login, tenants list, tenant details, rejection dialog | Admin | `/admin/*` | — | — | — | — | — | **BLOCKED** *(no Admin creds + BE-01)* |
| **A02** | Owner dashboard, KPIs, date/branch filters, rules-based insights label (`AUD-08`, `AUD-10`) | Owner | `/owner` | — | — | — | — | — | **BLOCKED** *(requires user login in Edge)* |
| **A03** | Owner Inventory CRUD, units, receive batch, movements, alerts (`AUD-02`) | Owner | `/owner/inventory` | — | — | — | — | — | **BLOCKED** *(requires user login in Edge)* |
| **A04** | Owner Menu create/edit/deactivate/sizes/kind/caffeine (`AUD-07`) | Owner | `/owner/menu` | — | — | — | — | — | **BLOCKED** *(requires user login in Edge)* |
| **A05** | Owner Payments multi-branch & reject dialog (`AUD-05`) | Owner | `/owner/payments` | — | — | — | — | — | **BLOCKED** *(requires user login in Edge)* |
| **A06** | Owner Tables explicit branch picker (`AUD-05`) | Owner | `/owner/tables` | — | — | — | — | — | **BLOCKED** *(requires user login in Edge)* |
| **A07** | Owner Subscription fields & `404` empty state (`AUD-06`) | Owner | `/owner/subscription` | — | — | — | — | — | **BLOCKED** *(requires user login + BE-05)* |
| **A08** | Staff roles (Manager, Captain, Cashier, Barista, Head Barista) & Najma Manager `401` (`AUD-11`) | Staff | `/staff/*` | — | — | — | — | — | **BLOCKED** *(requires user login + BE-06)* |

---

## 3. Sanitized Network & Console Evidence

### T05 — `GET /t/demo-nagma/api/v1/guest/qr/test-table` (and `/menu`)
- **HTTP Status:** `404` (`application/problem+json`)
- **Sanitized Response Body:**
  ```json
  {
    "type": "https://tools.ietf.org/html/rfc9110#section-15.5.5",
    "title": "Not Found",
    "status": 404,
    "detail": "The table QR was not found.",
    "code": "GuestQr.NotFound",
    "traceId": "400018b8-1000-d200-b63f-84710c7967bb",
    "correlationId": "b0cbc5c789fd4ad1ae64186a6773c76f"
  }
  ```
- **Observed UI:** `"قائمة الطاولة — العنصر المطلوب غير موجود. إعادة المحاولة"` (clean Arabic error, zero crash).
- **Minor Observation (`FE-02`, Low):** `GuestMenuPage` fires `/guest/qr/{code}/menu` in parallel with `/guest/qr/{code}` even before verifying QR existence, producing a second expected `404`.

### T09 & T10 — `GET /api/v1/admin/onboarding-requests` (Unauthenticated)
- **HTTP Status:** `401` (`application/problem+json`)
- **Sanitized Response Body:**
  ```json
  {
    "type": "https://tools.ietf.org/html/rfc9110#section-15.5.2",
    "title": "Unauthorized",
    "status": 401,
    "detail": "Authentication is required to use this resource.",
    "code": "Identity.NotAuthenticated",
    "traceId": "40001033-1000-ae00-b63f-84710c7967bb",
    "correlationId": "59c5cd65b7264675ab66036f87837704"
  }
  ```
- **Exact Root Cause (`FE-01`, Low):** `src/features/admin/components/AdminLayout.tsx:18` executes `useAdminOnboardingRequestsQuery(isApi)` **outside** `<RoleGate allow={["super_admin"]}>`, so visiting `/admin/*` without an Admin session fires one unauthorized request before `RoleGate` renders `"يلزم تسجيل الدخول"`. The UI guard itself works and never leaks data.

---

## 4. Limitations

- Authenticated workflows for the 12 demo accounts and Platform Admin were **not** executed in this pass because no passwords were provided (per security policy, passwords must be entered directly by the user in Edge).
- Notice on **T02**: password toggle button matched selector logic inside the automated script and returned `"password"` after click-twice/first-button match; visual inspection was not substituted by screenshot capture.
- No real payments, refunds, orders, or production database writes were executed.

---

## 5. Follow-Up Live 12-Account Authenticated Run (`2026-12-25T01:18–01:20Z`)

- **Browser:** Real visible Microsoft Edge `Edg/159.0.4402.78` with isolated QA profile and CDP inspection.
- **Secrets Policy:** Shared password was injected strictly via ephemeral process environment variable and never written to disk, git, logs, or reports.
- **Login Results:** **10 / 12** accounts returned HTTP `200 OK`; **2 / 12** returned HTTP `401 Auth.InvalidCredentials`:
  - `demo-nagma` Owner (`200` → `/owner`), Cashier (`200` → `/staff`), Barista (`200` → `/staff/kitchen`), Head Barista (`200` → `/staff/kitchen`)
  - `demo-nagma` **Manager** (`401 Auth.InvalidCredentials`, `traceId: 40001380-3803-7000-b63f-84710c7967bb`)
  - `demo-nagma` **Captain** (`401 Auth.InvalidCredentials`, failed twice, `traceId: 400014a9-1005-1b00-b63f-84710c7967bb`)
  - `demo-qamar` Owner (`200` → `/owner`), Manager (`200` → `/owner`, scoped to assigned `branchId`), Captain (`200` → `/staff`), Cashier (`200` → `/staff`), Barista (`200` → `/staff/kitchen`), Head Barista (`200` → `/staff/kitchen`)
- **Deep Owner Checks (`demo-nagma` & `demo-qamar`):**
  - `/owner` (`AUD-08`, `AUD-10`): **PASS** — `hasRulesLabel: true`, `hasAiLabel: false`, `cafe-profile.timezone = "UTC"`, 0 console errors, 0 broken images.
  - `/owner/inventory` (`AUD-02`): **PASS** — 4 tabs (`الأصناف`, `الأرصدة`, `التنبيهات (9)`, `الحركات`), expiry toggle present, strict unit dropdown (`Kg`, `G`, `L`, `Ml`, `Piece`, `Pack`), 0 failed calls.
  - `/owner/menu` (`AUD-07`): **PASS** — add product dialog includes `Kind`, `Caffeine`, `Ingredients`, `Sizes & prices`, 0 failed calls.
  - `/owner/payments` (`AUD-05`): **PASS** — multi-branch aggregation with branch labels, 0 failed calls.
  - `/owner/tables` (`AUD-05`): **PASS** — explicit branch selection prompt (`showsBranchPrompt: true`), 0 failed calls.
  - `/owner/subscription` (`AUD-06`): **Empty State PASS / Data BLOCKED** — `GET /subscription` and `/subscription/history` return `404 Subscription.NotFound` on both cafés; UI renders clean empty state.
  - `/owner/reports`, `/owner/insights`, `/owner/notifications`: **PASS** — 0 failed calls, 0 console errors, 0 broken images.
- **Live Guest QR Check (`demo-qamar` real table code):**
  - `GET /t/demo-qamar/api/v1/guest/qr/aVej5tGkVwLwo3qgk0ikrA` → **`200 OK`**
  - `GET /t/demo-qamar/api/v1/guest/qr/aVej5tGkVwLwo3qgk0ikrA/menu` → **`200 OK`**
  - Rendered `"قهوة قمر"` menu with `Large / Medium / Small` prices, 0 broken images, 0 overflow, 0 failed calls (no order submitted).
- **Frontend Fixes Applied After This Run:**
  - `FE-01` fixed in `src/features/admin/components/AdminLayout.tsx`.
  - `FE-02` fixed in `src/features/guest/pages/GuestMenuPage.tsx`.
