import { createFileRoute } from "@tanstack/react-router";
import { OwnerBranchesPage } from "@/features/owner/pages/OwnerBranchesPage";

export const Route = createFileRoute("/owner/branches")({ component: OwnerBranchesPage });
