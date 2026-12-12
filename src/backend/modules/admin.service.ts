import { apiClient } from "../client/api-client";
import type {
  ApprovalResponse,
  CreatePlanCommand,
  CreatePlanVersionCommand,
  CurrentAdminResponse,
  NotificationAttemptState,
  OffsetPageOfNotificationAttemptListItem,
  OffsetPageOfOnboardingRequestListItem,
  OffsetPageOfPlanResponse,
  OffsetPageOfSubscriptionHistoryItem,
  OnboardingRequestDetail,
  PlanResponse,
  RejectOnboardingRequestCommand,
  RejectionResponse,
  SeedRunResponse,
  SeedSummary,
  SortDirection,
  SubscriptionOverviewResponse,
  TenantMigrationStage,
  TenantSchemaUpgradeResponse,
} from "../contracts/swagger.types";

/** Admin: GET /api/v1/admin/me */
export function getAdminMe(signal?: AbortSignal): Promise<CurrentAdminResponse> {
  return apiClient.request<CurrentAdminResponse>({ method: "GET", path: "/api/v1/admin/me", authScope: "admin", signal });
}

/** AdminDevSeed: POST /api/v1/admin/dev/seed */
export function postAdminDevSeed(signal?: AbortSignal): Promise<SeedRunResponse> {
  return apiClient.request<SeedRunResponse>({ method: "POST", path: "/api/v1/admin/dev/seed", authScope: "admin", signal });
}

/** AdminDevSeed: GET /api/v1/admin/dev/seed/summary */
export function getAdminDevSeedSummary(signal?: AbortSignal): Promise<SeedSummary> {
  return apiClient.request<SeedSummary>({ method: "GET", path: "/api/v1/admin/dev/seed/summary", authScope: "admin", signal });
}

/** AdminNotifications: GET /api/v1/admin/notifications */
export function getAdminNotifications(query?: { State?: NotificationAttemptState; Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean }, signal?: AbortSignal): Promise<OffsetPageOfNotificationAttemptListItem> {
  return apiClient.request<OffsetPageOfNotificationAttemptListItem>({ method: "GET", path: "/api/v1/admin/notifications", authScope: "admin", query, signal });
}

/** AdminOnboardingRequests: GET /api/v1/admin/onboarding-requests */
export function getAdminOnboardingRequests(query?: { Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean; State?: string; Sort?: string; SortDirection?: SortDirection }, signal?: AbortSignal): Promise<OffsetPageOfOnboardingRequestListItem> {
  return apiClient.request<OffsetPageOfOnboardingRequestListItem>({ method: "GET", path: "/api/v1/admin/onboarding-requests", authScope: "admin", query, signal });
}

/** AdminOnboardingRequests: GET /api/v1/admin/onboarding-requests/{id} */
export function getAdminOnboardingRequestsById(id: string, signal?: AbortSignal): Promise<OnboardingRequestDetail> {
  return apiClient.request<OnboardingRequestDetail>({ method: "GET", path: `/api/v1/admin/onboarding-requests/${encodeURIComponent(String(id))}`, authScope: "admin", signal });
}

/** AdminOnboardingRequests: POST /api/v1/admin/onboarding-requests/{id}/approve */
export function postAdminOnboardingRequestsByIdApprove(id: string, signal?: AbortSignal): Promise<ApprovalResponse> {
  return apiClient.request<ApprovalResponse>({ method: "POST", path: `/api/v1/admin/onboarding-requests/${encodeURIComponent(String(id))}/approve`, authScope: "admin", signal });
}

/** AdminOnboardingRequests: POST /api/v1/admin/onboarding-requests/{id}/reject */
export function postAdminOnboardingRequestsByIdReject(id: string, body: RejectOnboardingRequestCommand, signal?: AbortSignal): Promise<RejectionResponse> {
  return apiClient.request<RejectionResponse>({ method: "POST", path: `/api/v1/admin/onboarding-requests/${encodeURIComponent(String(id))}/reject`, authScope: "admin", body, signal });
}

/** AdminPlans: GET /api/v1/admin/plans */
export function getAdminPlans(query?: { Page?: number | string; PageSize?: number | string; IncludeTotalCount?: boolean; Sort?: string; SortDirection?: SortDirection }, signal?: AbortSignal): Promise<OffsetPageOfPlanResponse> {
  return apiClient.request<OffsetPageOfPlanResponse>({ method: "GET", path: "/api/v1/admin/plans", authScope: "admin", query, signal });
}

/** AdminPlans: POST /api/v1/admin/plans */
export function postAdminPlans(body: CreatePlanCommand, signal?: AbortSignal): Promise<PlanResponse> {
  return apiClient.request<PlanResponse>({ method: "POST", path: "/api/v1/admin/plans", authScope: "admin", body, signal });
}

/** AdminPlans: POST /api/v1/admin/plans/{planId}/versions */
export function postAdminPlansByPlanIdVersions(planId: string, body: CreatePlanVersionCommand, signal?: AbortSignal): Promise<PlanResponse> {
  return apiClient.request<PlanResponse>({ method: "POST", path: `/api/v1/admin/plans/${encodeURIComponent(String(planId))}/versions`, authScope: "admin", body, signal });
}

/** AdminPlans: GET /api/v1/admin/plans/{planId} */
export function getAdminPlansByPlanId(planId: string, signal?: AbortSignal): Promise<PlanResponse> {
  return apiClient.request<PlanResponse>({ method: "GET", path: `/api/v1/admin/plans/${encodeURIComponent(String(planId))}`, authScope: "admin", signal });
}

/** AdminSchemaUpgrades: POST /api/v1/admin/tenants/{tenantId}/schema-upgrades */
export function postAdminTenantsByTenantIdSchemaUpgrades(tenantId: string, query?: { stage?: TenantMigrationStage }, signal?: AbortSignal): Promise<TenantSchemaUpgradeResponse> {
  return apiClient.request<TenantSchemaUpgradeResponse>({ method: "POST", path: `/api/v1/admin/tenants/${encodeURIComponent(String(tenantId))}/schema-upgrades`, authScope: "admin", query, signal });
}

/** AdminTenantSubscription: GET /api/v1/admin/tenants/{tenantId}/subscription */
export function getAdminTenantsByTenantIdSubscription(tenantId: string, signal?: AbortSignal): Promise<SubscriptionOverviewResponse> {
  return apiClient.request<SubscriptionOverviewResponse>({ method: "GET", path: `/api/v1/admin/tenants/${encodeURIComponent(String(tenantId))}/subscription`, authScope: "admin", signal });
}

/** AdminTenantSubscription: GET /api/v1/admin/tenants/{tenantId}/subscription/history */
export function getAdminTenantsByTenantIdSubscriptionHistory(tenantId: string, query?: { page?: number | string; pageSize?: number | string; includeTotalCount?: boolean }, signal?: AbortSignal): Promise<OffsetPageOfSubscriptionHistoryItem> {
  return apiClient.request<OffsetPageOfSubscriptionHistoryItem>({ method: "GET", path: `/api/v1/admin/tenants/${encodeURIComponent(String(tenantId))}/subscription/history`, authScope: "admin", query, signal });
}
