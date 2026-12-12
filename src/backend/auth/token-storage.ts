export type AuthScope = "admin" | "tenant";

export interface StoredTokenSession {
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
  /** Tenant slug bound to this session when scope === "tenant". */
  tenantSlug?: string;
}

const STORAGE_KEYS: Record<AuthScope, string> = {
  admin: "cafehub_auth_admin",
  tenant: "cafehub_auth_tenant",
};

const memorySessions: Partial<Record<AuthScope, StoredTokenSession>> = {};

export function getTokenSession(scope: AuthScope): StoredTokenSession | null {
  const mem = memorySessions[scope];
  if (mem) return mem;
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEYS[scope]);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredTokenSession;
    if (!parsed?.accessToken || !parsed?.refreshToken) return null;
    memorySessions[scope] = parsed;
    return parsed;
  } catch {
    return null;
  }
}

export function setTokenSession(scope: AuthScope, session: StoredTokenSession): void {
  memorySessions[scope] = session;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(STORAGE_KEYS[scope], JSON.stringify(session));
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

export function clearTokenSession(scope: AuthScope): void {
  delete memorySessions[scope];
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEYS[scope]);
  } catch {
    // Ignore storage errors.
  }
}

export function isAccessTokenExpired(session: StoredTokenSession, skewMs = 15_000): boolean {
  const exp = Date.parse(session.accessTokenExpiresAt);
  if (Number.isNaN(exp)) return false;
  return Date.now() + skewMs >= exp;
}

export function isRefreshTokenExpired(session: StoredTokenSession): boolean {
  const exp = Date.parse(session.refreshTokenExpiresAt);
  if (Number.isNaN(exp)) return false;
  return Date.now() >= exp;
}
