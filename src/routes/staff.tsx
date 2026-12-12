import { createFileRoute } from "@tanstack/react-router";
import { StaffLayout } from "@/features/staff/components/StaffLayout";

export const Route = createFileRoute("/staff")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Staff workspace | CafeHub" },
      { name: "description", content: "Live order feed, captain-assisted orders, bill settlement, station tickets and attendance for café staff." },
      { property: "og:title", content: "CafeHub staff workspace" },
      { property: "og:description", content: "Fast tools for captains, baristas and kitchen staff." },
    ],
  }),
  component: StaffLayout,
});
