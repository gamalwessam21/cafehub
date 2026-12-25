# CafeHub — Integration Audit Summary (READ-ONLY)

- **Commit Audited:** `62e3182` (`main`)
- **Live OpenAPI:** `https://cafehub-backend.runasp.net/openapi/v1.json` — **HTTP 200** (175 paths, **210 operations**, 279 schemas; `/swagger/v1/swagger.json` = **404**)
- **Changes Made:** **NONE** (read-only audit; only these 2 report files created)

## Coverage Snapshot
- **Fully integrated & correct:** `12` / 210 (5.7%)
- **Partially integrated:** `29` / 210 (13.8%)
- **Implemented but incorrect:** `7` / 210 (3.3%)
- **Hook defined, unused in UI:** `14` / 210 (6.7%)
- **Service only (not in UI):** `148` / 210 (70.5%)

## Top Blockers First (Verified)
1. **[Critical · Frontend] Guest QR Checkout Broken** — `GuestMenuPage.tsx` sends `guestDisplayName: null` (required 1–64 chars, no digits) and relies on `sessionStorage` for tenant slug.
2. **[Critical · Frontend] Inventory Creation Validation Bug** — `OwnerInventoryPage.tsx` defaults `unit: "kg"` and uses free-text input (fallback `"unit"`); backend requires `Kg | G | L | Ml | Piece | Pack`. Receive/movements/alerts hooks unused.
3. **[High · Both] Admin Tenant Subscription Mismatch** — `AdminTenantDetailsPage.tsx` calls `/admin/onboarding-requests/{id}` instead of `GET /api/v1/admin/tenants/{tenantId}/subscription`; no `GET /api/v1/admin/tenants` endpoint exists in OpenAPI.
4. **[High · Frontend] Admin Rejection Hardcodes Demo Reason** — `AdminRequestDetailsPage.tsx` submits `DEMO.rejectionReasons[0].en` without opening a reason dialog.
5. **[High · Frontend] Payments & Tables Silently Pick Branch 1** — `OwnerPaymentsPage.tsx` & `OwnerTablesPage.tsx` show branch 1 data when **"All branches"** is selected.
6. **[High · Both] Subscriptions Missing in DB + Incomplete UI** — Demo cafés return `404 Subscription.NotFound`; `OwnerSubscriptionPage` omits price, period, history, and renewal controls.
7. **[High · Frontend] Product Creation Hardcodes Fields** — `OwnerMenuPage.tsx` hardcodes `kind: "Drink"`, single `"Regular"` size, no edit/deactivate/reactivate/images UI.
8. **[Medium · Frontend] Misleading "AI" Label** — Live `/insights` returns `source: "rules"` (rules-based), but `OwnerDashboardPage` labels it **"AI Business Insights"**.
9. **[Medium · Frontend] Query Invalidation & Timezone Gaps** — Order/payment/inventory mutations omit `dashboard-leakage`/`insights`/`bills` invalidation; date ranges use browser local TZ instead of `cafe-profile.timezone`.
10. **[Medium · Backend/Data] Najma Manager Inactive** — `manager@demo-nagma.test` returns `401` because it is inactive (`غير نشط`) in Najma's DB.

## Verified vs Untested
- **Verified (Static + Prior Live Edge):** OpenAPI 3.1.1 diff, 210-endpoint coverage matrix, `tsc` (`0`), `vitest` (`53/53`), `build` (`0`), `eslint` (`3,502` baseline problems), cross-tenant `404` isolation across 11 tenant accounts (prior Edge run).
- **Untested / Pending:** Live Admin portal login (no credentials), re-testing `62e3182` on Vercel in Edge after server restart, real financial/refund mutations (intentionally skipped), 148 service-only backend features.

Full report: `docs/qa/COMPLETE_FRONTEND_BACKEND_AUDIT.md`
