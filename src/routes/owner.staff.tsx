import { createFileRoute } from "@tanstack/react-router";
import { OwnerStaffPage } from "@/features/owner/pages/OwnerStaffPage";

export const Route = createFileRoute("/owner/staff")({ component: OwnerStaffPage });
