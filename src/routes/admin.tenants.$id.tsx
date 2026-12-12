import { createFileRoute } from "@tanstack/react-router";
import { AdminTenantDetailsPage } from "@/features/admin/pages/AdminTenantDetailsPage";

export const Route = createFileRoute("/admin/tenants/$id")({ component: AdminTenantDetailsRoute });

function AdminTenantDetailsRoute() {
  const { id } = Route.useParams();
  return <AdminTenantDetailsPage id={id} />;
}
