import { createFileRoute } from "@tanstack/react-router";
import { OwnerMenuPage } from "@/features/owner/pages/OwnerMenuPage";

export const Route = createFileRoute("/owner/menu/")({ component: OwnerMenuPage });
