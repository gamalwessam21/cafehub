import { createFileRoute } from "@tanstack/react-router";
import { OwnerTablesPage } from "@/features/owner/pages/OwnerTablesPage";

export const Route = createFileRoute("/owner/tables")({ component: OwnerTablesPage });
