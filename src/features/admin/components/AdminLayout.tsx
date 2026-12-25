import { Outlet, useNavigate } from "@tanstack/react-router";
import { Activity, Building2, CreditCard, Inbox, LayoutDashboard, LogOut, Rocket, Settings } from "lucide-react";
import { AppShell } from "@/shared/components/layouts/AppShell";
import { Button } from "@/shared/components/ui/button";
import { RoleGate } from "@/app/components/RoleGate";
import { NotificationsBell } from "@/app/components/NotificationsBell";
import { useI18n } from "@/i18n";
import { useData } from "@/state/demo/hooks";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { logoutAdmin } from "@/backend/auth/auth-session";
import { useAdminOnboardingRequestsQuery } from "@/backend/query/use-api-queries";

export function AdminLayout() {
  return (
    <RoleGate allow={["super_admin"]}>
      <AdminLayoutContent />
    </RoleGate>
  );
}

function AdminLayoutContent() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const data = useData();
  const isApi = resolveDomainSource("admin") === "api";
  const reqQ = useAdminOnboardingRequestsQuery(isApi);

  const pending = isApi
    ? (reqQ.data?.items?.length ?? 0)
    : data.requests.filter((r) => r.review === "awaiting_review").length;
  const prov = isApi
    ? 0
    : data.requests.filter((r) => r.review === "approved" && ["queued", "running", "failed", "not_started"].includes(r.provisioning)).length;

  const signOutFooter = isApi ? (
    <Button
      variant="ghost"
      className="w-full justify-start text-on-dark/80 hover:bg-sidebar-accent hover:text-on-dark"
      onClick={() => {
        void logoutAdmin().finally(() => navigate({ to: "/login" }));
      }}
    >
      <LogOut className="size-4" />
      {t("Sign out", "تسجيل الخروج")}
    </Button>
  ) : undefined;

  return (
    <AppShell
      title={t("Platform console", "لوحة المنصة")}
      subtitle={t("Super Admin", "مدير المنصة")}
      notifications={<NotificationsBell audience="super_admin" />}
      footer={signOutFooter}
      groups={[
        { items: [{ to: "/admin", label: t("Overview", "نظرة عامة"), icon: LayoutDashboard, exact: true }] },
        {
          label: t("Onboarding", "الانضمام"),
          items: [
            { to: "/admin/requests", label: t("Onboarding requests", "طلبات الانضمام"), icon: Inbox, badge: pending },
            { to: "/admin/provisioning", label: t("Provisioning", "التجهيز"), icon: Rocket, badge: prov },
          ],
        },
        {
          label: t("Platform", "المنصة"),
          items: [
            { to: "/admin/tenants", label: t("Tenants", "المستأجرون"), icon: Building2 },
            { to: "/admin/subscriptions", label: t("Subscriptions", "الاشتراكات"), icon: CreditCard },
            { to: "/admin/audit", label: t("Activity & audit", "النشاط والتدقيق"), icon: Activity },
            { to: "/admin/settings", label: t("Settings", "الإعدادات"), icon: Settings },
          ],
        },
      ]}
    >
      <Outlet />
    </AppShell>
  );
}
