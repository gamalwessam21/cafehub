import { createFileRoute } from "@tanstack/react-router";
import { ForgotPasswordPage } from "@/features/authentication/pages/ForgotPasswordPage";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset password | CafeHub" },
      { name: "description", content: "Request a CafeHub password reset link." },
      { property: "og:title", content: "Reset your CafeHub password" },
      { property: "og:description", content: "Password recovery for owners and staff." },
    ],
  }),
  component: ForgotPasswordPage,
});
