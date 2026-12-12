import { Outlet } from "@tanstack/react-router";
import { Activity, Building2, CreditCard, Inbox, LayoutDashboard, Rocket, Settings } from "lucide-react";
import { AppShell } from "@/shared/components/layouts/AppShell";
import { RoleGate } from "@/app/components/RoleGate";
import { NotificationsBell } from "@/app/components/NotificationsBell";
import { useI18n } from "@/i18n";
import { useData } from "@/state/demo/hooks";

export function AdminLayout() {
  const { t } = useI18n();
  const data = useData();
  const pending = data.requests.filter((r) => r.review === "awaiting_review").length;
  const prov = data.requests.filter((r) => r.review === "approved" && ["queued", "running", "failed", "not_started"].includes(r.provisioning)).length;
  return (
    <RoleGate allow={["super_admin"]}>
      <AppShell
        title={t("Platform console", "لوحة المنصة")}
        subtitle={t("Super Admin", "مدير المنصة")}
        notifications={<NotificationsBell audience="super_admin" />}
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
    </RoleGate>
  );
}
