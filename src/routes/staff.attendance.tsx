import { createFileRoute } from "@tanstack/react-router";
import { StaffAttendancePage } from "@/features/staff/pages/StaffAttendancePage";

export const Route = createFileRoute("/staff/attendance")({
  validateSearch: (s: Record<string, unknown>): { b?: string; t?: string } => ({
    b: typeof s.b === "string" ? s.b : undefined,
    t: typeof s.t === "string" ? s.t : undefined,
  }),
  component: StaffAttendanceRoute,
});

function StaffAttendanceRoute() {
  const search = Route.useSearch();
  return <StaffAttendancePage b={search.b} t={search.t} />;
}
