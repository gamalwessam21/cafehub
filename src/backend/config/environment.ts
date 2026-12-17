export type DataSourceMode = "demo" | "api" | "hybrid";

export interface BackendEnvironment {
  apiBaseUrl: string;
  dataSourceMode: DataSourceMode;
  timeoutMs: number;
}

const DEFAULT_API_BASE_URL = "https://cafehub-backend.runasp.net";
const DEFAULT_TIMEOUT_MS = 30_000;

function readEnvVar(key: string): string | undefined {
  if (typeof import.meta !== "undefined" && import.meta.env) {
    const val = (import.meta.env as Record<string, unknown>)[key];
    if (typeof val === "string" && val.trim().length > 0) return val.trim();
  }
  if (typeof process !== "undefined" && process.env) {
    const val = process.env[key];
    if (typeof val === "string" && val.trim().length > 0) return val.trim();
  }
  return undefined;
}

export function isProductionBuild(): boolean {
  return typeof import.meta !== "undefined" && Boolean((import.meta.env as Record<string, unknown> | undefined)?.PROD);
}

export function normalizeBaseUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error("VITE_API_BASE_URL cannot be empty.");
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`Invalid VITE_API_BASE_URL: "${trimmed}"`);
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`VITE_API_BASE_URL must use http or https: "${trimmed}"`);
  }
  return trimmed.replace(/\/+$/, "");
}

export function parseDataSourceMode(raw: string | undefined, isProd = isProductionBuild()): DataSourceMode {
  if (isProd) return "api";
  if (!raw) return "api";
  if (raw === "demo" || raw === "api" || raw === "hybrid") return raw;
  throw new Error(`Invalid VITE_DATA_SOURCE_MODE: "${raw}". Expected "demo", "api", or "hybrid".`);
}

export function parseTimeoutMs(raw: string | undefined): number {
  if (!raw) return DEFAULT_TIMEOUT_MS;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) {
    throw new Error(`Invalid VITE_API_TIMEOUT_MS: "${raw}". Expected a positive number.`);
  }
  return Math.floor(n);
}

export function getBackendEnvironment(): BackendEnvironment {
  const apiBaseUrl = normalizeBaseUrl(readEnvVar("VITE_API_BASE_URL") ?? DEFAULT_API_BASE_URL);
  const dataSourceMode = parseDataSourceMode(readEnvVar("VITE_DATA_SOURCE_MODE"));
  const timeoutMs = parseTimeoutMs(readEnvVar("VITE_API_TIMEOUT_MS"));
  return { apiBaseUrl, dataSourceMode, timeoutMs };
}

export const backendEnv: BackendEnvironment = getBackendEnvironment();
