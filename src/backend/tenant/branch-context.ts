import { useCallback, useSyncExternalStore } from "react";

const BRANCH_STORAGE_PREFIX = "cafehub_selected_branch:";

const listeners = new Set<() => void>();
const memorySelection = new Map<string, string>();

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Formats a Date or epoch timestamp into a `YYYY-MM-DD` string required by Swagger
 * `format: "date"` query parameters (`from`, `to`).
 * Uses the café's IANA timezone when provided (e.g. `"UTC"` or `"Africa/Cairo"`),
 * falling back to the browser's local calendar only when omitted or invalid.
 */
export function formatApiDate(timestampOrDate: number | Date, timeZone?: string | null): string {
  const d = typeof timestampOrDate === "number" ? new Date(timestampOrDate) : timestampOrDate;
  if (timeZone && timeZone.trim().length > 0) {
    try {
      const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: timeZone.trim(),
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).formatToParts(d);
      const y = parts.find((p) => p.type === "year")?.value;
      const m = parts.find((p) => p.type === "month")?.value;
      const day = parts.find((p) => p.type === "day")?.value;
      if (y && m && day) return `${y}-${m}-${day}`;
    } catch {
      // Invalid IANA timezone string — fall back to local calendar below.
    }
  }
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function toApiDateRange(
  range: { from: number; to: number },
  timeZone?: string | null,
): { from: string; to: string } {
  return {
    from: formatApiDate(range.from, timeZone),
    to: formatApiDate(range.to, timeZone),
  };
}

export function getSelectedBranchFilter(slug: string | null): string {
  if (!slug) return "all";
  const mem = memorySelection.get(slug);
  if (mem) return mem;
  if (typeof window !== "undefined") {
    try {
      const stored = window.sessionStorage.getItem(`${BRANCH_STORAGE_PREFIX}${slug}`);
      if (stored && stored.trim().length > 0) {
        memorySelection.set(slug, stored.trim());
        return stored.trim();
      }
    } catch {
      // Ignore storage errors.
    }
  }
  return "all";
}

export function setSelectedBranchFilter(slug: string | null, branchId: string): void {
  if (!slug) return;
  const value = branchId && branchId.trim().length > 0 ? branchId.trim() : "all";
  memorySelection.set(slug, value);
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(`${BRANCH_STORAGE_PREFIX}${slug}`, value);
    } catch {
      // Ignore storage errors.
    }
  }
  notifyListeners();
}

export function useSelectedBranchFilter(slug: string | null): [string, (branchId: string) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => getSelectedBranchFilter(slug),
    () => "all",
  );
  const setValue = useCallback(
    (branchId: string) => {
      setSelectedBranchFilter(slug, branchId);
    },
    [slug],
  );
  return [value, setValue];
}

/**
 * Resolves an optional `branchId` query parameter (returns `undefined` when "all" is selected).
 */
export function resolveOptionalBranchId(
  selectedFilter: string,
  branches: readonly { id?: string | null }[],
): string | undefined {
  if (!selectedFilter || selectedFilter === "all") return undefined;
  const match = branches.find((b) => b.id === selectedFilter);
  return match?.id ?? undefined;
}

/**
 * Resolves a required `BranchId` query parameter (falls back to the first available branch
 * when "all" is selected, or `undefined` if the tenant has no branches yet).
 */
export function resolveRequiredBranchId(
  selectedFilter: string,
  branches: readonly { id?: string | null }[],
): string | undefined {
  if (selectedFilter && selectedFilter !== "all") {
    const match = branches.find((b) => b.id === selectedFilter);
    if (match?.id) return match.id;
  }
  return branches.find((b) => Boolean(b.id))?.id ?? undefined;
}

/**
 * Checks whether a `/me` identity holds a specific backend permission code.
 * Owners hold full access if `effectivePermissions` is omitted; otherwise checks the exact list.
 */
export function hasTenantPermission(
  me: { userKind?: string | null; roles?: readonly string[] | null; effectivePermissions?: readonly string[] | null } | null | undefined,
  permission: string,
): boolean {
  if (!me) return false;
  if (Array.isArray(me.effectivePermissions)) {
    return me.effectivePermissions.includes(permission);
  }
  const kind = (me.userKind ?? "").toLowerCase();
  const roles = (me.roles ?? []).map((r) => r.toLowerCase());
  return kind === "owner" || roles.some((r) => r.includes("owner") || r.includes("admin"));
}

/** Returns true if the tenant identity is allowed into the Owner/Manager portal. */
export function isOwnerPortalUser(
  me: { userKind?: string | null; roles?: readonly string[] | null } | null | undefined,
): boolean {
  if (!me) return false;
  const kind = (me.userKind ?? "").toLowerCase();
  if (kind === "owner") return true;
  const roles = (me.roles ?? []).map((r) => r.toLowerCase());
  return roles.some((r) => r === "owner" || r.includes("owner") || r === "admin" || r === "manager");
}
