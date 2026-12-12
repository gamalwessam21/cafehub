# Phase 4 — Audit & Verification Report

## Scope
Full audit of `src/backend/` against the uploaded OpenAPI 3.1.1 specification (`swaggerr.json`: `175` paths, `210` operations, `279` schemas, `55` tags). Live `https://cafehub-backend.runasp.net/swagger/v1/swagger.json` returned HTTP `404`.

## Audit Findings & Fixes Applied
| # | File | Issue Found | Fix Applied | Verification |
|---|---|---|---|---|
| 1 | `src/backend/modules/guest.service.ts` | 4 `TenantGuestMutes` endpoints (`GET/POST /t/{slug}/api/v1/guest-mutes`, `POST .../lift`, `GET .../summary`) had `authScope: "public"` instead of `"tenant"` despite requiring Bearer auth in Swagger. | Changed all 4 to `authScope: "tenant"`. | Automated audit (`AUTH_SCOPE_BUGS: []`) + unit test in `src/backend/backend.test.ts`. |
| 2 | `src/features/admin/pages/AdminRequestDetailsPage.tsx` | Missing required `requestId` field in `RejectOnboardingRequestCommand`. | Added `requestId: id`. | `bunx tsc --noEmit` (`exit 0`). |
| 3 | `src/features/owner/pages/OwnerBranchesPage.tsx` | Referenced `isActive`/`phone` instead of `BranchResponse`'s `lifecycleStatus`/`contactPhone`. | Updated to exact Swagger fields. | `bunx tsc --noEmit` (`exit 0`). |
| 4 | `src/features/owner/pages/OwnerStaffPage.tsx` | Referenced `status` instead of `StaffResponse`'s `isActive`. | Updated to exact Swagger field. | `bunx tsc --noEmit` (`exit 0`). |

## Verified Metrics
- **Service files**: `15` modules under `src/backend/modules/`
- **Service functions**: `210 / 210` (`100%`)
- **OpenAPI schemas generated**: `279 / 279` (`100%`)
- **`any` usage in `src/backend/`**: `0` files
- **AuthScope mismatches**: `0 / 210`
- **UI-connected operations**: `22 / 210` (`10.5%`), remaining `188 / 210` are `Service only`
- **Demo integrity**: `cafehub-demo` / `DATA_VERSION = 3` preserved untouched
