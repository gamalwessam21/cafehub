import { createFileRoute } from "@tanstack/react-router";
import { AdminAuditPage } from "@/features/admin/pages/AdminAuditPage";

export const Route = createFileRoute("/admin/audit")({ component: AdminAuditPage });
