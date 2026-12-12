import { createFileRoute } from "@tanstack/react-router";
import { RoleGate } from "@/app/components/RoleGate";
import { StaffBillsPage } from "@/features/staff/pages/StaffBillsPage";

export const Route = createFileRoute("/staff/bills")({
  component: () => (
    <RoleGate allow={["captain"]}>
      <StaffBillsPage />
    </RoleGate>
  ),
});
