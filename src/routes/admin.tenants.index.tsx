import { createFileRoute } from "@tanstack/react-router";
import { AdminTenantsPage } from "@/features/admin/pages/AdminTenantsPage";

export const Route = createFileRoute("/admin/tenants/")({ component: AdminTenantsPage });
