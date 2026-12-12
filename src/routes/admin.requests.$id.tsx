import { createFileRoute } from "@tanstack/react-router";
import { AdminRequestDetailsPage } from "@/features/admin/pages/AdminRequestDetailsPage";

export const Route = createFileRoute("/admin/requests/$id")({ component: AdminRequestDetailsRoute });

function AdminRequestDetailsRoute() {
  const { id } = Route.useParams();
  return <AdminRequestDetailsPage id={id} />;
}
