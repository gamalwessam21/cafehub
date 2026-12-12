import { createFileRoute } from "@tanstack/react-router";
import { OwnerProfilePage } from "@/features/owner/pages/OwnerProfilePage";

export const Route = createFileRoute("/owner/profile")({ component: OwnerProfilePage });
