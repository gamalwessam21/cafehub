import { apiClient } from "../client/api-client";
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
  const key =
    idempotencyKey && idempotencyKey.trim().length > 0
      ? idempotencyKey.trim()
      : typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  return apiClient.request<PaymentOutcomeResponse>({
    method: "POST",
    path: `/api/v1/onboarding/requests/${encodeURIComponent(String(id))}/payments`,
    headers: { "Idempotency-Key": key },
    authScope: "public",
    signal,
  });
}

/** OnboardingRequests: GET /api/v1/onboarding/requests/{id}/status */
export function getOnboardingRequestsByIdStatus(id: string, signal?: AbortSignal): Promise<OnboardingStatusResponse> {
  return apiClient.request<OnboardingStatusResponse>({ method: "GET", path: `/api/v1/onboarding/requests/${encodeURIComponent(String(id))}/status`, authScope: "public", signal });
}
