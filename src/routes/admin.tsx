import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/features/admin/components/AdminLayout";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Super Admin — Platform console | CafeHub" },
      { name: "description", content: "CafeHub platform administration: tenants, onboarding approvals, subscriptions and provisioning." },
      { property: "og:title", content: "CafeHub Super Admin console" },
      { property: "og:description", content: "Approve cafés, monitor subscriptions and provisioning." },
    ],
  }),
  component: AdminLayout,
});
