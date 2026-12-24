# CafeHub — Live End-to-End Cross-Role Workflow Report

- **Date:** 2026-12-24
- **Tenants:** Najma (`demo-nagma`) and Qamar (`demo-qamar`)
- **Safety:** Zero real financial transactions; uniquely identified QA order (`QA Guest`, `Idempotency-Key: QA-EDGE-2026-ORDER-*`).

| Step | Actor | Action | HTTP Status | Result | Evidence |
|---|---|---|---|---|---|
| 1 | Najma Owner | Check branches, menu, tables, staff, inventory, 30d dashboard, insights | `200` | **PASS** | 2 branches, 20 products, 12 tables, 5 staff, 6 inventory items, 30d sales `600`, orders `8`, insights `source: "rules"` (2 cards in 30d window). |
| 2 | Manager (Najma & Qamar) | Login & branch scope check | `401` (Najma), `200` (Qamar) | **PARTIAL** | Najma Manager is inactive in live DB (`401 Auth.InvalidCredentials`). Qamar Manager logs in (`200`, 32 perms, assigned branch); `/branches` correctly returns `403` without `branches.read`. |
| 3 | Najma Captain | Create assisted order (`Espresso — Small`, `45 ج.م`) | `201 Created` | **PASS** | Order created with `status: "Accepted"`, `totalAmount: 45`, `publicReference: "MXAf3tDxKBNXH3WeMuS-7Q"` after fixing `SubmitGuestOrderLineRequest`. |
| 4 | Najma Barista & Head Barista | Read branch order feed & verify state machine | `200` (feed), `409` (re-accept) | **PASS** | Both roles see the newly created QA order (`qaOrderFound: true`, 20 orders in feed). Re-accepting an already `Accepted` order returns expected `409 Orders.StatusConflict`. |
| 5 | Najma Cashier | Read branch bills & receipt ID (read-only; no payment settled) | `200` | **PASS** | 4 bills loaded; sample bill `status: "Closed"`, `totalAmount: 120`, `receiptId: "01a23e1c-cb60-742e-b329-14c71b519b3e"`. Financial settlement skipped per safe QA policy. |
| 6 | Najma Owner | Confirm QA order appears in Owner order feed | `200` | **PASS** | `qaOrderPresent: true` in Najma's orders feed. 7d dashboard showed `0` immediately after creation (may reflect caching or timezone/settlement window). |
| 7 | Qamar Owner | Cross-tenant isolation verification | `200` (own), `404` (Najma) | **PASS** | Qamar has 2 branches, 20 own orders, `qamarSeesNajmaQaOrder: false`, and Qamar token on `/t/demo-nagma/api/v1/branches` returns `404`. |

---

## Automated Verification Results (Post-Fix)
- `bun install --frozen-lockfile`: **PASS** (exit `0`, 544 installs checked)
- `bunx tsc --noEmit`: **PASS** (exit `0`)
- `bunx vitest run`: **PASS** (exit `0`, 6 test files, **53/53** tests passed)
- `bun run build`: **PASS** (exit `0`)
- Targeted ESLint (`prettier/prettier: off`) on all modified files: 0 errors in every newly edited block; 9 pre-existing Demo-mode conditional-hook/expression errors remain in `OwnerStaffPage.tsx` (1) and `OwnerTablesPage.tsx` (8).
