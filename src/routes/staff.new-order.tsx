import { createFileRoute } from "@tanstack/react-router";
import { RoleGate } from "@/app/components/RoleGate";
import { StaffNewOrderPage } from "@/features/staff/pages/StaffNewOrderPage";

export const Route = createFileRoute("/staff/new-order")({
  component: () => (
    <RoleGate allow={["captain"]}>
      <StaffNewOrderPage />
    </RoleGate>
  ),
});
