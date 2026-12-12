import { backendEnv, type DataSourceMode } from "./environment";

export type ResourceDomain =
  | "admin"
  | "auth"
  | "onboarding"
  | "owner"
  | "staff"
  | "guest";

export type DomainSource = "demo" | "api";

/**
 * Explicit data ownership policy for Demo, API, and Hybrid modes.
 * Never silently switches from API to Demo on error.
 */
export interface HybridSourcePolicy {
  admin: DomainSource;
  auth: DomainSource;
  onboarding: DomainSource;
  owner: DomainSource;
  staff: DomainSource;
  guest: DomainSource;
}

const DEFAULT_HYBRID_POLICY: HybridSourcePolicy = {
  admin: "api",
  auth: "api",
  onboarding: "api",
  owner: "api",
  staff: "demo",
  guest: "demo",
};

let runtimeModeOverride: DataSourceMode | null = null;
let runtimeHybridPolicy: HybridSourcePolicy = { ...DEFAULT_HYBRID_POLICY };

export function getActiveDataSourceMode(): DataSourceMode {
  return runtimeModeOverride ?? backendEnv.dataSourceMode;
}

export function setRuntimeDataSourceMode(mode: DataSourceMode | null): void {
  runtimeModeOverride = mode;
}

export function getHybridSourcePolicy(): HybridSourcePolicy {
  return runtimeHybridPolicy;
}

export function setHybridSourcePolicy(policy: Partial<HybridSourcePolicy>): void {
  runtimeHybridPolicy = { ...runtimeHybridPolicy, ...policy };
}

export function resolveDomainSource(domain: ResourceDomain): DomainSource {
  const mode = getActiveDataSourceMode();
  if (mode === "demo") return "demo";
  if (mode === "api") return "api";
  return runtimeHybridPolicy[domain];
}
