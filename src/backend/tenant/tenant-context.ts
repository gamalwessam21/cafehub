import { ApiError } from "../errors/api-error";

const TENANT_SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;
const TENANT_STORAGE_KEY = "cafehub_active_tenant_slug";

let inMemoryTenantSlug: string | null = null;

export function isValidTenantSlug(slug: string | null | undefined): slug is string {
  return typeof slug === "string" && TENANT_SLUG_RE.test(slug.trim());
}

export function assertTenantSlug(slug: string | null | undefined): string {
  if (!isValidTenantSlug(slug)) {
    throw new ApiError({
      code: "CONFIGURATION_ERROR",
      message: "Active tenant slug is missing or invalid.",
    });
  }
  return slug.trim();
}

export function getActiveTenantSlug(): string | null {
  if (inMemoryTenantSlug) return inMemoryTenantSlug;
  if (typeof window !== "undefined") {
    try {
      const stored = window.sessionStorage.getItem(TENANT_STORAGE_KEY);
      if (isValidTenantSlug(stored)) {
        inMemoryTenantSlug = stored.trim();
        return inMemoryTenantSlug;
      }
    } catch {
      // Ignore storage access errors in restricted contexts.
    }
  }
  return null;
}

export function setActiveTenantSlug(slug: string | null): void {
  if (slug === null) {
    inMemoryTenantSlug = null;
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.removeItem(TENANT_STORAGE_KEY);
      } catch {
        // Ignore storage errors.
      }
    }
    return;
  }
  const normalized = assertTenantSlug(slug);
  inMemoryTenantSlug = normalized;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(TENANT_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage errors.
    }
  }
}

/**
 * Replaces `{slug}` in a Swagger tenant path (`/t/{slug}/api/v1/...`) safely.
 */
export function buildTenantPath(pathTemplate: string, slug: string): string {
  const validSlug = assertTenantSlug(slug);
  if (!pathTemplate.includes("{slug}")) {
    throw new ApiError({
      code: "CONFIGURATION_ERROR",
      message: `Expected tenant path template with {slug}, got "${pathTemplate}".`,
    });
  }
  return pathTemplate.replace("{slug}", encodeURIComponent(validSlug));
}
