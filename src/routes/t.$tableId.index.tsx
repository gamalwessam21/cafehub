import { createFileRoute } from "@tanstack/react-router";
import { GuestMenuPage } from "@/features/guest/pages/GuestMenuPage";

export const Route = createFileRoute("/t/$tableId/")({
  component: GuestMenuRoute,
});

function GuestMenuRoute() {
  const { tableId } = Route.useParams();
  return <GuestMenuPage tableId={tableId} />;
}
