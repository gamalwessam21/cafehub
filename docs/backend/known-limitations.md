# Known Limitations & Open Items

1. **Live Swagger URL**: `https://cafehub-backend.runasp.net/swagger/v1/swagger.json` returned HTTP `404` during discovery. Implementation and code generation used the uploaded OpenAPI 3.1.1 snapshot (`swaggerr.json`, 175 paths, 210 operations, 279 schemas).
2. **No Self-Service Password Reset Endpoint**: `swaggerr.json` does not define a public forgot-password endpoint. `ForgotPasswordPage` displays a bilingual notice in `api` mode directing users to their café owner or platform admin.
3. **Browser E2E & Live Backend Verification**: Automated tests use mocked `fetch` responses; no live production data mutations or Playwright browser E2E runs were executed.
4. **Partial UI Wiring**: All 210 operations have typed service functions (`100%` service coverage). `17` core auth/onboarding/admin/orders/bills operations are directly wired into existing UI pages; the remaining `193` operations are implemented at the service layer (`Service only`) and tracked in `docs/backend/api-coverage-matrix.md`.
5. **Cross-Role Demo Domain Components**: `src/components/orders/` and `src/components/menu/Customizer.tsx` remain in place for Demo mode; API-mode views render live backend lists without duplicating Demo components.
6. **Lint Baseline**: `eslint .` reports pre-existing Prettier formatting errors across the repo; no mass formatting was run.
