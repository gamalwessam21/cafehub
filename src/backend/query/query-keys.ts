import type { QueryClient } from "@tanstack/react-query";

/**
 * Centralized, scope-isolated TanStack Query key factory.
 * Admin, Tenant (keyed by slug), and Public caches never collide.
 */
export const queryKeys = {
  admin: {
    all: ["admin"] as const,
    domain: (domain: string, ...parts: unknown[]) => ["admin", domain, ...parts] as const,
  },
  tenant: {
    all: (slug: string) => ["tenant", slug] as const,
    domain: (slug: string, domain: string, ...parts: unknown[]) =>
      ["tenant", slug, domain, ...parts] as const,
  },
  public: {
    all: ["public"] as const,
    domain: (domain: string, ...parts: unknown[]) => ["public", domain, ...parts] as const,
  },
} as const;

export async function clearAdminQueries(queryClient: QueryClient): Promise<void> {
  queryClient.removeQueries({ queryKey: queryKeys.admin.all });
}

export async function clearTenantQueries(queryClient: QueryClient, slug?: string): Promise<void> {
  if (slug) {
    queryClient.removeQueries({ queryKey: queryKeys.tenant.all(slug) });
  } else {
    queryClient.removeQueries({ queryKey: ["tenant"] });
  }
}
