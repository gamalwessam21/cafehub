import { useEffect, useMemo, useState } from "react";
import { Outlet, useNavigate } from "@tanstack/react-router";
import { ChefHat, ClipboardList, Clock, LogOut, PlusCircle, Receipt } from "lucide-react";
import { AppShell, type NavItem } from "@/shared/components/layouts/AppShell";
import { Button } from "@/shared/components/ui/button";
import { RoleGate } from "@/app/components/RoleGate";
import { NotificationsBell } from "@/app/components/NotificationsBell";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { useI18n } from "@/i18n";
import { useStaffScope } from "../hooks/scope";
import { demo } from "@/state/demo/store";
import { ymd } from "@/state/demo/util";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug, setActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { hasTenantPermission, resolveRequiredBranchId, useSelectedBranchFilter } from "@/backend/tenant/branch-context";
import { logoutTenant } from "@/backend/auth/auth-session";
import { useTenantBranchesQuery, useTenantMeQuery, useTenantOrdersQuery } from "@/backend/query/use-api-queries";

function Clock2() {
  const { time } = useI18n();
  const [now, setNow] = useState(() => new Date().toISOString());
  useEffect(() => { const iv = setInterval(() => setNow(new Date().toISOString()), 30000); return () => clearInterval(iv); }, []);
  return <span className="num hidden text-sm font-semibold text-muted-foreground md:inline">{time(now)}</span>;
}

export function StaffLayout() {
  const { t, L } = useI18n();
  const navigate = useNavigate();
  const { data, session, staff, branch, cafe } = useStaffScope();
  const isApi = resolveDomainSource("staff") === "api";
  const slug = getActiveTenantSlug();
  const [branchFilter] = useSelectedBranchFilter(slug);
  const meQ = useTenantMeQuery(slug, isApi);
  const meBranchId = meQ.data?.branchId ?? null;
  const canReadBranches = hasTenantPermission(meQ.data, "branches.read");
  const canViewBills = hasTenantPermission(meQ.data, "bills.view");
  const canViewAttendance = hasTenantPermission(meQ.data, "attendance.view");
  const branchesQ = useTenantBranchesQuery(slug, isApi && !meBranchId && canReadBranches);
  const branches = useMemo(() => branchesQ.data?.items ?? [], [branchesQ.data?.items]);
  const apiBranchId = useMemo(
    () => meBranchId || resolveRequiredBranchId(branchFilter, branches),
    [meBranchId, branchFilter, branches],
  );
  const ordersQ = useTenantOrdersQuery(slug, { BranchId: apiBranchId }, isApi && Boolean(apiBranchId));

  const pending = isApi
    ? (ordersQ.data?.items?.filter((o) => /pending/i.test(o.status)).length ?? 0)
    : data.orders.filter((o) => o.branchId === branch.id && o.status === "pending").length;
  const active = isApi
    ? (ordersQ.data?.items?.filter((o) => /accepted|preparing/i.test(o.status)).length ?? 0)
    : data.orders.filter((o) => o.branchId === branch.id && (o.status === "accepted" || o.status === "preparing")).length;
  const onShift = !isApi && staff && data.attendance.some((a) => a.staffId === staff.id && a.date === ymd(Date.now()) && !a.checkOut);

  const apiRoles = meQ.data?.roles ?? [];
  const captain = isApi
    ? !apiRoles.some((r) => /barista|kitchen/i.test(r)) || apiRoles.some((r) => /captain|cashier|manager|owner/i.test(r))
    : session.role === "captain";

  const items: NavItem[] = captain
    ? [
        { to: "/staff", label: t("Orders", "الطلبات"), icon: ClipboardList, exact: true, badge: pending },
        { to: "/staff/new-order", label: t("New order", "طلب جديد"), icon: PlusCircle },
        ...(!isApi || !meQ.data || canViewBills ? [{ to: "/staff/bills", label: t("Bills", "الفواتير"), icon: Receipt }] : []),
        { to: "/staff/kitchen", label: t("Stations", "المحطات"), icon: ChefHat, badge: active },
        ...(!isApi || !meQ.data || canViewAttendance ? [{ to: "/staff/attendance", label: t("Attendance", "الحضور"), icon: Clock }] : []),
      ]
    : [
        { to: "/staff/kitchen", label: t("Tickets", "التذاكر"), icon: ChefHat, badge: active },
        ...(!isApi || !meQ.data || canViewAttendance ? [{ to: "/staff/attendance", label: t("Attendance", "الحضور"), icon: Clock }] : []),
      ];
  const myBranches = data.branches.filter((b) => b.cafeId === cafe.id && (!staff || staff.branchIds.includes(b.id)));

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
    <RoleGate allow={["captain", "barista"]}>
      <AppShell
        title={isApi ? (slug ?? t("CafeHub", "CafeHub")) : L(cafe.name)}
        subtitle={isApi ? ((meQ.data as { fullName?: string; email?: string } | undefined)?.fullName ?? (meQ.data as { email?: string } | undefined)?.email ?? t("Staff", "موظف")) : `${staff?.name ?? t("Staff", "موظف")} · ${L(branch.name)}`}
        notifications={<NotificationsBell audience="staff" scopeId={isApi ? undefined : branch.id} />}
        groups={[{ items }]}
        bottomNav={items}
        footer={signOutFooter}
        headerExtra={
          <div className="flex items-center gap-2">
            <Clock2 />
            {!isApi && (onShift ? <StatusBadge status="checked_in" /> : <StatusBadge status="absent" className="hidden sm:inline-flex" />)}
            {!isApi && myBranches.length > 1 && (
              <Select value={branch.id} onValueChange={(v) => demo.patchSession({ branchId: v })}>
                <SelectTrigger className="h-9 w-36 text-xs" aria-label={t("Branch", "الفرع")}><SelectValue /></SelectTrigger>
                <SelectContent>{myBranches.map((b) => <SelectItem key={b.id} value={b.id}>{L(b.name)}</SelectItem>)}</SelectContent>
              </Select>
            )}
          </div>
        }
      >
        <Outlet />
      </AppShell>
    </RoleGate>
  );
}
