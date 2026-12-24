# CafeHub — Microsoft Edge 12-Account Live QA Report

- **Date:** 2026-12-24
- **Frontend:** `https://cafehub-eight.vercel.app/` (commit `d65295c` before fixes)
- **Backend:** `https://cafehub-backend.runasp.net/`
- **OpenAPI:** `https://cafehub-backend.runasp.net/openapi/v1.json` (HTTP `200`, 3.1.1, 175 paths, 210 operations, 279 schemas)
- **Browser:** Visible Microsoft Edge (`Edg/159.0.4402.78`), maximized, DevTools enabled (`--auto-open-devtools-for-tabs`), isolated QA profile.
- **Secrets Policy:** Shared password, JWTs, cookies, and `Authorization` headers were never logged, printed, or stored in reports or git.

---

## Summary Matrix (All 12 Accounts)

| # | Café | Role | Email | Login | Redirect | `userKind` / `roles` | `branchId` | Perms | Cross-Tenant vs Other Café | Logout | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Najma (`demo-nagma`) | Owner | `owner@demo-nagma.test` | **200** | `/owner` | `Owner` / `["Owner"]` | `null` (2 branches) | 38 | `404` on all probes | Clicked & cleared | **PARTIAL** (`/subscription` 404) |
| 2 | Najma (`demo-nagma`) | Manager | `manager@demo-nagma.test` | **401** | `/login` | — | — | — | — | — | **BLOCKED** (Inactive in Najma staff directory) |
| 3 | Najma (`demo-nagma`) | Captain | `captain@demo-nagma.test` | **200** | `/staff` | `Staff` / `["Captain"]` | Main branch | 16 | `404` on all probes | Clicked & cleared | **PASS** (after `RoleGate` wait fix) |
| 4 | Najma (`demo-nagma`) | Cashier | `cashier@demo-nagma.test` | **200** | `/staff` | `Staff` / `["Cashier"]` | Main branch | 16 | `404` on all probes | Clicked & cleared | **PASS** (after `RoleGate` wait fix) |
| 5 | Najma (`demo-nagma`) | Barista | `barista@demo-nagma.test` | **200** | `/staff/kitchen` | `Staff` / `["Barista"]` | Main branch | 5 | `404` on all probes | Clicked & cleared | **PARTIAL** (fixed `403 /branches`) |
| 6 | Najma (`demo-nagma`) | Head Barista | `head.barista@demo-nagma.test` | **200** | `/staff/kitchen` | `Staff` / `["Head of Barista"]` | Main branch | 8 | `404` on all probes | Clicked & cleared | **PARTIAL** (fixed `403 /branches`) |
| 7 | Qamar (`demo-qamar`) | Owner | `owner@demo-qamar.test` | **200** | `/owner` | `Owner` / `["Owner"]` | `null` (2 branches) | 38 | `404` on all probes | Clicked & cleared | **PARTIAL** (`/subscription` 404) |
| 8 | Qamar (`demo-qamar`) | Manager | `manager@demo-qamar.test` | **200** | `/staff` (fixed → `/owner`) | `Staff` / `["Manager"]` | Main branch | 32 | `404` on all probes | Clicked & cleared | **PARTIAL** (fixed routing + `branches.read` guard) |
| 9 | Qamar (`demo-qamar`) | Captain | `captain@demo-qamar.test` | **200** | `/staff` | `Staff` / `["Captain"]` | Main branch | 16 | `404` on all probes | Clicked & cleared | **PASS** (after `RoleGate` wait fix) |
| 10 | Qamar (`demo-qamar`) | Cashier | `cashier@demo-qamar.test` | **200** | `/staff` | `Staff` / `["Cashier"]` | Main branch | 16 | `404` on all probes | Clicked & cleared | **PASS** (after `RoleGate` wait fix) |
| 11 | Qamar (`demo-qamar`) | Barista | `barista@demo-qamar.test` | **200** | `/staff/kitchen` | `Staff` / `["Barista"]` | Main branch | 4 | `404` on all probes | Clicked & cleared | **PARTIAL** (fixed `403 /branches` + `attendance.view`) |
| 12 | Qamar (`demo-qamar`) | Head Barista | `head.barista@demo-qamar.test` | **200** | `/staff/kitchen` | `Staff` / `["Head of Barista"]` | Main branch | 7 | `404` on all probes | Clicked & cleared | **PARTIAL** (fixed `403 /branches` + `attendance.view`) |

> **Note on Permissions Difference:** Najma Barista (`5` perms) and Head Barista (`8` perms) include `attendance.view`. Qamar Barista (`4` perms) and Head Barista (`7` perms) omit `attendance.view`. Head Barista adds `inventory.manage`, `inventory.receive`, and `inventory.view` beyond Barista in both cafés.

---

## Cross-Tenant & Tenant-to-Admin Isolation

Every authenticated account (11/11) was probed against the other café's `/api/v1/branches`, `/api/v1/staff`, `/api/v1/inventory`, and against the platform endpoint `/api/v1/admin/tenants`:
- **Result:** HTTP **`404`** on **all 4 probes** for **all 11 authenticated accounts** (zero cross-tenant or tenant-to-admin exposure).

---

## AI Dashboard & Insights Verification

- Endpoint: `GET /t/{slug}/api/v1/insights?from=2026-12-18&to=2026-12-24`
- Live HTTP Status: **`200 OK`** on both Najma and Qamar Owners.
- Actual Live Response (identical schema):
  ```json
  {
    "source": "rules",
    "generatedAt": "2026-12-24T17:02:20.2145323+00:00",
    "cards": [
      {
        "title": "Stock is close to its expiry date",
        "evidence": [{ "key": "nearExpiryItems", "value": 4 }],
        "recommendation": "Plan a promotion or internal use for the near-expiry batches before they expire.",
        "confidence": 0.7
      }
    ],
    "reason": null
  }
  ```
- Rendered live in `ApiInsightCard` with `rules`, generation timestamp, title, `70%` confidence badge, `nearExpiryItems: 4` evidence box, and recommendation text. Zero fake/hardcoded AI content.
- Dashboard 7-day range (`2026-12-18` to `2026-12-24`) returned genuine zeros because seeded orders were from `2026-12-02`; 30-day range (`2026-11-25` to `2026-12-24`) returned `sales: 600`, `orders: 8`, `aov: 75`.

---

## Console & View-Transition Notes

- **Console errors (`console.error`):** **`0`** across all 12 accounts.
- **Exceptions:** Only `InvalidStateError: Transition was aborted because of invalid state. Document hidden` during rapid automated tab navigation when Edge's document visibility changed; zero React crashes or hydration errors.
- **Broken images:** **`0`** across landing, login, onboarding, forgot-password, and all tested Owner/Staff pages.
