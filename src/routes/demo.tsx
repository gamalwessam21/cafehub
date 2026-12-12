import { createFileRoute } from "@tanstack/react-router";
import { DemoPage } from "@/features/demo/pages/DemoPage";

export const Route = createFileRoute("/demo")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Live demo hub | CafeHub" },
      { name: "description", content: "Explore CafeHub as a super admin, café owner, captain, barista or guest. Guided journeys for onboarding, QR ordering, billing, WiFi and inventory." },
      { property: "og:title", content: "CafeHub live demo hub" },
      { property: "og:description", content: "Try every CafeHub role with simulated data — no sign-up needed." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DemoPage,
});
