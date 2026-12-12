import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/features/authentication/pages/LoginPage";

export const Route = createFileRoute("/login")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>): { email?: string } => ({
    email: typeof s.email === "string" ? s.email : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Sign in | CafeHub" },
      { name: "description", content: "Sign in to your CafeHub owner or staff workspace." },
      { property: "og:title", content: "Sign in to CafeHub" },
      { property: "og:description", content: "Owner and staff sign-in for provisioned cafés." },
    ],
  }),
  component: LoginRoute,
});

function LoginRoute() {
  const search = Route.useSearch();
  return <LoginPage initialEmail={search.email} />;
}
