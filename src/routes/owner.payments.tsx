import { createFileRoute } from "@tanstack/react-router";
import { OwnerPaymentsPage } from "@/features/owner/pages/OwnerPaymentsPage";

export const Route = createFileRoute("/owner/payments")({ component: OwnerPaymentsPage });
