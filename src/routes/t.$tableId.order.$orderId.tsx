import { createFileRoute } from "@tanstack/react-router";
import { GuestOrderPage } from "@/features/guest/pages/GuestOrderPage";

export const Route = createFileRoute("/t/$tableId/order/$orderId")({
  validateSearch: (search: Record<string, unknown>): { cafe?: string; tenant?: string } => ({
    cafe: typeof search.cafe === "string" && search.cafe.trim() ? search.cafe.trim() : undefined,
    tenant: typeof search.tenant === "string" && search.tenant.trim() ? search.tenant.trim() : undefined,
  }),
  component: GuestOrderRoute,
});

function GuestOrderRoute() {
  const { tableId, orderId } = Route.useParams();
  const { cafe, tenant } = Route.useSearch();
  return <GuestOrderPage tableId={tableId} orderId={orderId} cafeSlug={cafe ?? tenant} />;
}
