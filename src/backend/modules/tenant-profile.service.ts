import { apiClient } from "../client/api-client";
import type {
  CafeProfileResponse,
  DashboardLeakageResponse,
  DashboardMetricResponse,
  DashboardResponse,
  InsightsResponse,
  OffsetPageOfSubscriptionHistoryItem,
  SetNextPlanRequest,
  SubscriptionOverviewResponse,
  SubscriptionRenewalResponse,
  UpdateCafeProfileRequest,
} from "../contracts/swagger.types";

/** TenantCafeProfile: GET /t/{slug}/api/v1/cafe-profile */
export function getCafeProfile(slug: string, signal?: AbortSignal): Promise<CafeProfileResponse> {
  return apiClient.request<CafeProfileResponse>({ method: "GET", path: "/t/{slug}/api/v1/cafe-profile", tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantCafeProfile: PUT /t/{slug}/api/v1/cafe-profile */
export function putCafeProfile(slug: string, body: UpdateCafeProfileRequest, signal?: AbortSignal): Promise<CafeProfileResponse> {
  return apiClient.request<CafeProfileResponse>({ method: "PUT", path: "/t/{slug}/api/v1/cafe-profile", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantCafeProfile: PUT /t/{slug}/api/v1/cafe-profile/logo (multipart/form-data) */
export function putCafeProfileLogo(slug: string, body: FormData, signal?: AbortSignal): Promise<CafeProfileResponse> {
  return apiClient.request<CafeProfileResponse>({ method: "PUT", path: "/t/{slug}/api/v1/cafe-profile/logo", tenantSlug: slug, authScope: "tenant", body, signal });
}

/** TenantDashboard: GET /t/{slug}/api/v1/dashboard */
export function getDashboard(slug: string, query?: { from?: string; to?: string; branchId?: string }, signal?: AbortSignal): Promise<DashboardResponse> {
  return apiClient.request<DashboardResponse>({ method: "GET", path: "/t/{slug}/api/v1/dashboard", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantDashboard: GET /t/{slug}/api/v1/dashboard/leakage */
export function getDashboardLeakage(slug: string, query?: { from?: string; to?: string; branchId?: string }, signal?: AbortSignal): Promise<DashboardLeakageResponse> {
  return apiClient.request<DashboardLeakageResponse>({ method: "GET", path: "/t/{slug}/api/v1/dashboard/leakage", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantDashboard: GET /t/{slug}/api/v1/dashboard/{metric} */
export function getDashboardByMetric(slug: string, metric: string, query?: { from?: string; to?: string; branchId?: string }, signal?: AbortSignal): Promise<DashboardMetricResponse> {
  return apiClient.request<DashboardMetricResponse>({ method: "GET", path: `/t/{slug}/api/v1/dashboard/${encodeURIComponent(String(metric))}`, tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantInsights: GET /t/{slug}/api/v1/insights */
export function getInsights(slug: string, query?: { from?: string; to?: string; branchId?: string }, signal?: AbortSignal): Promise<InsightsResponse> {
  return apiClient.request<InsightsResponse>({ method: "GET", path: "/t/{slug}/api/v1/insights", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantSubscription: GET /t/{slug}/api/v1/subscription */
export function getSubscription(slug: string, signal?: AbortSignal): Promise<SubscriptionOverviewResponse> {
  return apiClient.request<SubscriptionOverviewResponse>({ method: "GET", path: "/t/{slug}/api/v1/subscription", tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantSubscription: GET /t/{slug}/api/v1/subscription/history */
export function getSubscriptionHistory(slug: string, query?: { page?: number | string; pageSize?: number | string; includeTotalCount?: boolean }, signal?: AbortSignal): Promise<OffsetPageOfSubscriptionHistoryItem> {
  return apiClient.request<OffsetPageOfSubscriptionHistoryItem>({ method: "GET", path: "/t/{slug}/api/v1/subscription/history", tenantSlug: slug, authScope: "tenant", query, signal });
}

/** TenantSubscription: POST /t/{slug}/api/v1/subscription/renewal/{renewalId}/approve */
export function postSubscriptionRenewalByRenewalIdApprove(slug: string, renewalId: string, signal?: AbortSignal): Promise<SubscriptionRenewalResponse> {
  return apiClient.request<SubscriptionRenewalResponse>({ method: "POST", path: `/t/{slug}/api/v1/subscription/renewal/${encodeURIComponent(String(renewalId))}/approve`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantSubscription: POST /t/{slug}/api/v1/subscription/renewal/{renewalId}/decline */
export function postSubscriptionRenewalByRenewalIdDecline(slug: string, renewalId: string, signal?: AbortSignal): Promise<SubscriptionRenewalResponse> {
  return apiClient.request<SubscriptionRenewalResponse>({ method: "POST", path: `/t/{slug}/api/v1/subscription/renewal/${encodeURIComponent(String(renewalId))}/decline`, tenantSlug: slug, authScope: "tenant", signal });
}

/** TenantSubscription: PUT /t/{slug}/api/v1/subscription/next-plan */
export function putSubscriptionNextPlan(slug: string, body: SetNextPlanRequest, signal?: AbortSignal): Promise<SubscriptionRenewalResponse> {
  return apiClient.request<SubscriptionRenewalResponse>({ method: "PUT", path: "/t/{slug}/api/v1/subscription/next-plan", tenantSlug: slug, authScope: "tenant", body, signal });
}
