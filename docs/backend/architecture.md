# CafeHub Frontend Backend Integration Architecture

## Overview
`src/backend/` is the frontend's typed API integration layer for `CafeHub.WebApi | v1` (OpenAPI 3.1.1, 175 paths, 210 operations, 279 schemas). It is **not** a backend server.

## Structure
```text
src/backend/
├── config/
│   ├── environment.ts        # Validates VITE_API_BASE_URL, VITE_DATA_SOURCE_MODE, VITE_API_TIMEOUT_MS
│   └── data-source.config.ts # Deterministic demo | api | hybrid source policies (zero silent fallback)
├── errors/
│   └── api-error.ts          # ApiError + RFC 7807 ProblemDetails parser + bilingual user messages
├── tenant/
│   └── tenant-context.ts     # Slug validation, session storage, buildTenantPath("/t/{slug}/...")
├── auth/
│   ├── token-storage.ts      # Strictly isolated "admin" vs "tenant" sessionStorage token stores
│   └── auth-session.ts       # loginAdmin, logoutAdmin, loginTenant, logoutTenant, session listeners
├── client/
│   └── api-client.ts         # Centralized fetch client, JSON/FormData/Blob/204, AbortSignal, single-flight 401 refresh
├── contracts/
│   └── swagger.types.ts      # 279 OpenAPI 3.1.1 schemas generated from swaggerr.json
├── adapters/
│   └── domain-adapters.ts    # Pure DTO -> UI view model adapters
├── query/
│   ├── query-keys.ts         # Scope-isolated keys: ["admin", ...], ["tenant", slug, ...], ["public", ...]
│   └── use-api-queries.ts    # TanStack Query hooks & mutations
├── modules/                  # 15 domain service modules covering all 210 Swagger operations
└── backend.test.ts           # Unit & contract tests
```

## Key Guarantees
1. **Isolated Auth Scopes**: Admin tokens are never sent to `/t/{slug}/...` tenant endpoints; tenant tokens are never sent to `/api/v1/admin/...` endpoints.
2. **Single-Flight Refresh**: Concurrent `401` responses share one refresh request per scope to prevent refresh races.
3. **Cache Isolation**: `AppProviders` subscribes to `auth-session.ts` and clears `["admin"]` or `["tenant"]` query caches on login/logout.
4. **No Silent Demo Fallback**: `api` and `hybrid` modes surface explicit `ApiError` states via `ApiStatusBanner` and never fall back to Demo data on API failures.
5. **Preserved SSR**: Request-scoped `QueryClient` in `src/router.tsx`, `csrfMiddleware` in `src/start.ts`, and `readLang()` in `src/i18n/index.tsx` remain untouched.
