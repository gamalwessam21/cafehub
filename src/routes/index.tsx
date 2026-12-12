import { createFileRoute } from "@tanstack/react-router";
import { LandingPage } from "@/features/landing/pages/LandingPage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CafeHub — More customers, happier guests, a bigger café" },
      { name: "description", content: "QR table ordering, paid WiFi billing, Cash/Online/Hybrid bills, inventory alerts and AI insights for cafés in Egypt." },
      { property: "og:title", content: "CafeHub — Smart café ordering & operations" },
      { property: "og:description", content: "One connected system for QR ordering, WiFi, bills, stock and insight." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});
