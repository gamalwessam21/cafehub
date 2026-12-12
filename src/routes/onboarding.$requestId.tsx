import { createFileRoute } from "@tanstack/react-router";
import { OnboardingRequestPage } from "@/features/onboarding/pages/OnboardingRequestPage";

export const Route = createFileRoute("/onboarding/$requestId")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Registration status | CafeHub" },
      { name: "description", content: "Track your CafeHub subscription payment, admin review and workspace provisioning." },
      { property: "og:title", content: "Your CafeHub registration status" },
      { property: "og:description", content: "Payment, review and provisioning — each tracked separately." },
    ],
  }),
  component: OnboardingStatusRoute,
});

function OnboardingStatusRoute() {
  const { requestId } = Route.useParams();
  return <OnboardingRequestPage requestId={requestId} />;
}
