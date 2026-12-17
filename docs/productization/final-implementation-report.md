# CafeHub — Full Productization Audit & Implementation Report

## 1. Executive Summary
CafeHub has been transformed from a Demo-first prototype into a production-oriented multi-tenant Café Management SaaS frontend:
- **Production Data Source (`api` by default & enforced in PROD)**: `parseDataSourceMode` defaults to `"api"` and enforces `"api"` whenever `import.meta.env.PROD` is true, preventing any Demo bypass or fallback in production builds.
- **Demo Removed from Production UI**: `DemoSwitcher`, `DemoTag` pricing/checkout/notification markers, `/demo` links in `Hero` and `Footer`, and Demo quick-login accounts in `LoginPage` are hidden/disabled in `api` mode. Visiting `/demo` in `api` mode directs users to `/login` and `/get-started`.
- **Real Authentication & Account Creation**: `LoginPage` supports Admin (`/api/v1/admin/auth/login`) and Tenant (`/t/{slug}/api/v1/auth/login`) sign-in with isolated `sessionStorage` scopes (`cafehub_auth_admin` vs `cafehub_auth_tenant`), single-flight `401` refresh, and a direct `"Create café account"` link to `/get-started` (`POST /api/v1/onboarding/requests` + status tracker).
- **Role-Based Dashboards & Sign Out**: `AdminLayout`, `OwnerLayout`, and `StaffLayout` integrate `RoleGate`, live badge counts, permission-aware Staff navigation, and explicit Sign Out actions that clear role-specific TanStack Query caches.
- **Supplied Image Archive Integrated (`project-images.zip`)**: All **42** supplied assets (`public/favicon.ico`, **29** `src/assets/lp/` PNG/WebP assets incl. RTL variants, and **12** `src/assets/menu/` JPEGs) are extracted locally and bundled via `src/assets/lp/index.ts` and `src/state/demo/images.ts` — removing all Lovable CDN `.asset.json` runtime dependencies for Vercel.

## 2. Security & Limitations
- **Live Backend Availability**: `https://cafehub-backend.runasp.net/swagger/v1/swagger.json` returned HTTP `404` during discovery; API contracts and services are grounded in `swaggerr.json` (`OpenAPI 3.1.1`, `175` paths, `210` operations, `279` schemas).
- **Token Storage**: `swaggerr.json` returns JWT `accessToken` + `refreshToken` in JSON bodies rather than `HttpOnly` cookies, so tokens are isolated in `sessionStorage` (`cafehub_auth_admin` / `cafehub_auth_tenant`).
- **Password Reset**: No self-service forgot-password endpoint exists in `swaggerr.json`; `ForgotPasswordPage` displays an explicit bilingual notice in `api` mode.
- **API Coverage**: `37 / 210` (`17.6%`) operations are directly UI-integrated; `173 / 210` remain typed `Service only` in `docs/backend/api-coverage-matrix.md`.

## 3. Vercel Deployment Guide
- **Repository**: `https://github.com/gamalwessam21/cafehub.git` (`main`)
- **Framework Preset**: Vite / TanStack Start + Nitro (`bun run build`)
- **Install Command**: `bun install --frozen-lockfile`
- **Build Command**: `bun run build`
- **Environment Variables**:
  - `VITE_API_BASE_URL=https://cafehub-backend.runasp.net`
  - `VITE_DATA_SOURCE_MODE=api`
  - `VITE_API_TIMEOUT_MS=30000`
