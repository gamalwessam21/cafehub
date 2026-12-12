import { createFileRoute } from "@tanstack/react-router";
import { GetStartedPage } from "@/features/onboarding/pages/GetStartedPage";

export const Route = createFileRoute("/get-started")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>): { plan?: string; billing?: "monthly" | "yearly" } => ({
    plan: typeof s.plan === "string" ? s.plan : undefined,
    billing: s.billing === "yearly" ? "yearly" : s.billing === "monthly" ? "monthly" : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Get started — Register your café | CafeHub" },
      { name: "description", content: "Register your café, choose a plan and complete the subscription payment to request your CafeHub workspace." },
      { property: "og:title", content: "Register your café on CafeHub" },
      { property: "og:description", content: "Owner registration, plan selection and subscription checkout." },
    ],
  }),
  component: GetStartedRoute,
});

function GetStartedRoute() {
  const search = Route.useSearch();
  return <GetStartedPage initialPlan={search.plan} initialBilling={search.billing} />;
}
