import { createFileRoute } from "@tanstack/react-router";
import { OwnerSubscriptionPage } from "@/features/owner/pages/OwnerSubscriptionPage";

export const Route = createFileRoute("/owner/subscription")({ component: OwnerSubscriptionPage });
