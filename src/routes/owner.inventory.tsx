import { createFileRoute } from "@tanstack/react-router";
import { OwnerInventoryPage } from "@/features/owner/pages/OwnerInventoryPage";

export const Route = createFileRoute("/owner/inventory")({ component: OwnerInventoryPage });
