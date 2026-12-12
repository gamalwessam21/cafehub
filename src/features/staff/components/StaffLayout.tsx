import { useEffect, useState } from "react";
import { Outlet } from "@tanstack/react-router";
import { ChefHat, ClipboardList, Clock, PlusCircle, Receipt } from "lucide-react";
import { AppShell, type NavItem } from "@/shared/components/layouts/AppShell";
import { RoleGate } from "@/app/components/RoleGate";
import { NotificationsBell } from "@/app/components/NotificationsBell";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { useI18n } from "@/i18n";
import { useStaffScope } from "../hooks/scope";
import { demo } from "@/state/demo/store";
import { ymd } from "@/state/demo/util";

function Clock2() {
  const { time } = useI18n();
  const [now, setNow] = useState(() => new Date().toISOString());
  useEffect(() => { const iv = setInterval(() => setNow(new Date().toISOString()), 30000); return () => clearInterval(iv); }, []);
  return <span className="num hidden text-sm font-semibold text-muted-foreground md:inline">{time(now)}</span>;
}

export function StaffLayout() {
  const { t, L } = useI18n();
  const { data, session, staff, branch, cafe } = useStaffScope();
  const pending = data.orders.filter((o) => o.branchId === branch.id && o.status === "pending").length;
  const active = data.orders.filter((o) => o.branchId === branch.id && (o.status === "accepted" || o.status === "preparing")).length;
  const onShift = staff && data.attendance.some((a) => a.staffId === staff.id && a.date === ymd(Date.now()) && !a.checkOut);
  const captain = session.role === "captain";
  const items: NavItem[] = captain
    ? [
        { to: "/staff", label: t("Orders", "الطلبات"), icon: ClipboardList, exact: true, badge: pending },
        { to: "/staff/new-order", label: t("New order", "طلب جديد"), icon: PlusCircle },
        { to: "/staff/bills", label: t("Bills", "الفواتير"), icon: Receipt },
        { to: "/staff/kitchen", label: t("Stations", "المحطات"), icon: ChefHat, badge: active },
        { to: "/staff/attendance", label: t("Attendance", "الحضور"), icon: Clock },
      ]
    : [
        { to: "/staff/kitchen", label: t("Tickets", "التذاكر"), icon: ChefHat, badge: active },
        { to: "/staff/attendance", label: t("Attendance", "الحضور"), icon: Clock },
      ];
  const myBranches = data.branches.filter((b) => b.cafeId === cafe.id && (!staff || staff.branchIds.includes(b.id)));
  return (
    <RoleGate allow={["captain", "barista"]}>
      <AppShell
        title={L(cafe.name)}
        subtitle={`${staff?.name ?? t("Staff", "موظف")} · ${L(branch.name)}`}
        notifications={<NotificationsBell audience="staff" scopeId={branch.id} />}
        groups={[{ items }]}
        bottomNav={items}
        headerExtra={
          <div className="flex items-center gap-2">
            <Clock2 />
            {onShift ? <StatusBadge status="checked_in" /> : <StatusBadge status="absent" className="hidden sm:inline-flex" />}
            {myBranches.length > 1 && (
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
