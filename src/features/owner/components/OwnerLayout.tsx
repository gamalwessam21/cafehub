import { Outlet, useNavigate } from "@tanstack/react-router";
import { BarChart3, Bell, BookOpen, Boxes, Building, ClipboardList, CreditCard, LayoutDashboard, LogOut, QrCode, Settings, Sparkles, Store, Users, Wallet, Wifi, AlertTriangle } from "lucide-react";
import { AppShell } from "@/shared/components/layouts/AppShell";
import { Button } from "@/shared/components/ui/button";
import { RoleGate } from "@/app/components/RoleGate";
import { NotificationsBell } from "@/app/components/NotificationsBell";
import { BranchFilter } from "../components/BranchFilter";
import { useOwnerScope } from "../hooks/scope";
import { useI18n } from "@/i18n";
import { inventoryAlerts } from "@/state/demo/selectors";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug, setActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { logoutTenant } from "@/backend/auth/auth-session";
import { useTenantCafeProfileQuery, useTenantOrdersQuery } from "@/backend/query/use-api-queries";

export function OwnerLayout() {
  const { t, L } = useI18n();
  const navigate = useNavigate();
  const { data, cafe, tenant } = useOwnerScope();
  const isApi = resolveDomainSource("owner") === "api";
  const slug = getActiveTenantSlug();
  const profileQ = useTenantCafeProfileQuery(slug, isApi);
  const ordersQ = useTenantOrdersQuery(slug, isApi);

  const pending = isApi
    ? (ordersQ.data?.items?.filter((o) => /pending/i.test(o.status)).length ?? 0)
    : data.orders.filter((o) => o.cafeId === cafe.id && o.status === "pending").length;
  const alerts = isApi ? 0 : inventoryAlerts(data, cafe.id).length;
  const unread = isApi ? 0 : data.notifications.filter((n) => n.audience === "owner" && (!n.scopeId || n.scopeId === cafe.id) && !n.read).length;

  const signOutFooter = isApi ? (
    <Button
      variant="ghost"
      className="w-full justify-start text-on-dark/80 hover:bg-sidebar-accent hover:text-on-dark"
      onClick={() => {
        void logoutTenant(slug ?? undefined).finally(() => {
          setActiveTenantSlug(null);
          navigate({ to: "/login" });
        });
      }}
    >
      <LogOut className="size-4" />
      {t("Sign out", "تسجيل الخروج")}
    </Button>
  ) : undefined;

  return (
    <RoleGate allow={["owner"]}>
      <AppShell
        title={isApi ? (profileQ.data?.cafeName ?? slug ?? t("CafeHub", "CafeHub")) : L(cafe.name)}
        subtitle={t("Owner portal", "بوابة المالك")}
        notifications={<NotificationsBell audience="owner" scopeId={isApi ? undefined : cafe.id} />}
        headerExtra={isApi ? undefined : <BranchFilter className="hidden h-10 w-auto min-w-40 gap-2 md:flex" />}
        footer={signOutFooter}
        groups={[
          { items: [
            { to: "/owner", label: t("Overview", "نظرة عامة"), icon: LayoutDashboard, exact: true },
            { to: "/owner/notifications", label: t("Notifications", "الإشعارات"), icon: Bell, badge: unread },
          ] },
          { label: t("Operations", "التشغيل"), items: [
            { to: "/owner/orders", label: t("Orders", "الطلبات"), icon: ClipboardList, badge: pending },
            { to: "/owner/payments", label: t("Bills & payments", "الفواتير والمدفوعات"), icon: Wallet },
            { to: "/owner/inventory", label: t("Inventory", "المخزون"), icon: Boxes, badge: alerts },
            { to: "/owner/staff", label: t("Staff & attendance", "الفريق والحضور"), icon: Users },
          ] },
          { label: t("Menu & venue", "القائمة والمكان"), items: [
            { to: "/owner/menu", label: t("Menu", "القائمة"), icon: BookOpen },
            { to: "/owner/tables", label: t("Tables & QR", "الطاولات والأكواد"), icon: QrCode },
            { to: "/owner/branches", label: t("Branches", "الفروع"), icon: Building },
            { to: "/owner/wifi", label: t("WiFi", "الواي فاي"), icon: Wifi },
          ] },
          { label: t("Insights", "الرؤى"), items: [
            { to: "/owner/reports", label: t("Reports", "التقارير"), icon: BarChart3 },
            { to: "/owner/insights", label: t("AI insights", "رؤى ذكية"), icon: Sparkles },
          ] },
          { label: t("Account", "الحساب"), items: [
            { to: "/owner/profile", label: t("Café profile", "ملف المقهى"), icon: Store },
            { to: "/owner/settings", label: t("Settings", "الإعدادات"), icon: Settings },
            { to: "/owner/subscription", label: t("Subscription", "الاشتراك"), icon: CreditCard },
          ] },
        ]}
      >
        {!isApi && data.platform.maintenanceBanner && <p className="mb-4 flex items-center gap-2 rounded-xl bg-warning-soft px-4 py-3 text-sm text-warning"><AlertTriangle className="size-4" />{t("Scheduled platform maintenance tonight 02:00–03:00 (demo notice).", "صيانة مجدولة للمنصة الليلة 2:00–3:00 (تنبيه تجريبي).")}</p>}
        {!isApi && tenant?.status === "suspended" ? (
          <div className="surface-card p-8 text-center"><h1 className="text-xl font-bold">{t("Subscription suspended", "الاشتراك معلّق")}</h1><p className="mt-2 text-sm text-muted-foreground">{t("Contact CafeHub support to reactivate this café.", "تواصل مع دعم CafeHub لإعادة تفعيل المقهى.")}</p></div>
        ) : <Outlet />}
      </AppShell>
    </RoleGate>
  );
}
