import { createFileRoute } from "@tanstack/react-router";
import { OwnerInsightsPage } from "@/features/owner/pages/OwnerInsightsPage";

export const Route = createFileRoute("/owner/insights")({ component: OwnerInsightsPage });
