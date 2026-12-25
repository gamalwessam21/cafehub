import { createFileRoute } from "@tanstack/react-router";
import { GuestMenuPage } from "@/features/guest/pages/GuestMenuPage";

export const Route = createFileRoute("/t/$tableId/")({
  validateSearch: (search: Record<string, unknown>): { cafe?: string; tenant?: string; v?: string } => ({
    cafe: typeof search.cafe === "string" && search.cafe.trim() ? search.cafe.trim() : undefined,
    tenant: typeof search.tenant === "string" && search.tenant.trim() ? search.tenant.trim() : undefined,
    v: typeof search.v === "string" && search.v.trim() ? search.v.trim() : undefined,
  }),
  component: GuestMenuRoute,
});

function GuestMenuRoute() {
  const { tableId } = Route.useParams();
  const { cafe, tenant } = Route.useSearch();
  return <GuestMenuPage tableId={tableId} cafeSlug={cafe ?? tenant} />;
}
