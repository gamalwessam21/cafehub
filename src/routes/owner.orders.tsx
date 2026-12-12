import { createFileRoute } from "@tanstack/react-router";
import { OwnerOrdersPage } from "@/features/owner/pages/OwnerOrdersPage";

export const Route = createFileRoute("/owner/orders")({
  validateSearch: (s: Record<string, unknown>): { order?: string } => (typeof s.order === "string" ? { order: s.order } : {}),
  component: OwnerOrdersRoute,
});

function OwnerOrdersRoute() {
  const { order } = Route.useSearch();
  return <OwnerOrdersPage order={order} />;
}
