import { createFileRoute } from "@tanstack/react-router";
import { OwnerDashboardPage } from "@/features/owner/pages/OwnerDashboardPage";

export const Route = createFileRoute("/owner/")({ component: OwnerDashboardPage });
