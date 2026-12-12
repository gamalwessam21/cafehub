import { createFileRoute } from "@tanstack/react-router";
import { GuestOrderPage } from "@/features/guest/pages/GuestOrderPage";

export const Route = createFileRoute("/t/$tableId/order/$orderId")({
  component: GuestOrderRoute,
});

function GuestOrderRoute() {
  const { tableId, orderId } = Route.useParams();
  return <GuestOrderPage tableId={tableId} orderId={orderId} />;
}
