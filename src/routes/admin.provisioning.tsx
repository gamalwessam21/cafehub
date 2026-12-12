import { createFileRoute } from "@tanstack/react-router";
import { AdminProvisioningPage } from "@/features/admin/pages/AdminProvisioningPage";

export const Route = createFileRoute("/admin/provisioning")({ component: AdminProvisioningPage });
