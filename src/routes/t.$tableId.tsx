import { createFileRoute } from "@tanstack/react-router";
import { GuestLayout } from "@/features/guest/components/GuestLayout";

export const Route = createFileRoute("/t/$tableId")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>): { v?: string } => ({ v: typeof s.v === "string" ? s.v : undefined }),
  head: () => ({
    meta: [
      { title: "Table menu | CafeHub" },
      { name: "description", content: "Browse the café menu, order from your table and pay by cash or online — no app download needed." },
      { property: "og:title", content: "Order from your table" },
      { property: "og:description", content: "Scan, order and pay from your phone with CafeHub." },
    ],
  }),
  component: GuestLayoutRoute,
});

function GuestLayoutRoute() {
  const { tableId } = Route.useParams();
  const { v } = Route.useSearch();
  return <GuestLayout tableId={tableId} qrToken={v} />;
}
