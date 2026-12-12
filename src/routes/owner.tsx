import { createFileRoute } from "@tanstack/react-router";
import { OwnerLayout } from "@/features/owner/components/OwnerLayout";

export const Route = createFileRoute("/owner")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Owner portal | CafeHub" },
      { name: "description", content: "Run your café: dashboard, orders and bills, menu, tables and QR, WiFi, staff, inventory, reports and AI insights." },
      { property: "og:title", content: "CafeHub owner portal" },
      { property: "og:description", content: "Everything a café owner needs in one workspace." },
    ],
  }),
  component: OwnerLayout,
});
