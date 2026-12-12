import { createFileRoute } from "@tanstack/react-router";
import { OwnerMenuImportPage } from "@/features/owner/pages/OwnerMenuImportPage";

export const Route = createFileRoute("/owner/menu/import")({ component: OwnerMenuImportPage });
