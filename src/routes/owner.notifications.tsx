import { createFileRoute } from "@tanstack/react-router";
import { OwnerNotificationsPage } from "@/features/owner/pages/OwnerNotificationsPage";

export const Route = createFileRoute("/owner/notifications")({ component: OwnerNotificationsPage });
