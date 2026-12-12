import { createFileRoute } from "@tanstack/react-router";
import { StaffKitchenPage } from "@/features/staff/pages/StaffKitchenPage";

export const Route = createFileRoute("/staff/kitchen")({ component: StaffKitchenPage });
