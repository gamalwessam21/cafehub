import { apiClient, resolveIdempotencyKey } from "../client/api-client";
import type {
  OnboardingStatusResponse,
  OwnerRegistrationResponse,
  PaymentOutcomeResponse,
  RegisterOwnerCommand,
} from "../contracts/swagger.types";

/** OnboardingRequests: POST /api/v1/onboarding/requests */
export function postOnboardingRequests(body: RegisterOwnerCommand, signal?: AbortSignal): Promise<OwnerRegistrationResponse> {
  return apiClient.request<OwnerRegistrationResponse>({ method: "POST", path: "/api/v1/onboarding/requests", authScope: "public", body, signal });
}

/** OnboardingRequests: POST /api/v1/onboarding/requests/{id}/payments */
export function postOnboardingRequestsByIdPayments(
  id: string,
  idempotencyKey?: string,
  signal?: AbortSignal,
): Promise<PaymentOutcomeResponse> {
  return apiClient.request<PaymentOutcomeResponse>({
    method: "POST",
    path: `/api/v1/onboarding/requests/${encodeURIComponent(String(id))}/payments`,
    headers: { "Idempotency-Key": resolveIdempotencyKey(idempotencyKey) },
    authScope: "public",
    signal,
  });
}

/** OnboardingRequests: GET /api/v1/onboarding/requests/{id}/status */
export function getOnboardingRequestsByIdStatus(id: string, signal?: AbortSignal): Promise<OnboardingStatusResponse> {
  return apiClient.request<OnboardingStatusResponse>({ method: "GET", path: `/api/v1/onboarding/requests/${encodeURIComponent(String(id))}/status`, authScope: "public", signal });
}
