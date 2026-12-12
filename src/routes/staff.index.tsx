import { createFileRoute } from "@tanstack/react-router";
import { RoleGate } from "@/app/components/RoleGate";
import { StaffDashboardPage } from "@/features/staff/pages/StaffDashboardPage";

export const Route = createFileRoute("/staff/")({
  component: () => (
    <RoleGate allow={["captain"]}>
      <StaffDashboardPage />
    </RoleGate>
  ),
});
