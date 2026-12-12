import { createFileRoute } from "@tanstack/react-router";
import { OwnerSettingsPage } from "@/features/owner/pages/OwnerSettingsPage";

export const Route = createFileRoute("/owner/settings")({ component: OwnerSettingsPage });
