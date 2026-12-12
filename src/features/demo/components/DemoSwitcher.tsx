import { useState } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { ChefHat, ConciergeBell, FlaskConical, RotateCcw, ShieldCheck, Smartphone, Store, Map } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Button } from "@/shared/components/ui/button";
import { Label } from "@/shared/components/ui/label";
import { ConfirmDialog } from "@/shared/components/ui/ConfirmDialog";
import { ProvisioningRunner } from "./ProvisioningRunner";
import { LanguageSwitch } from "@/shared/components/brand/LanguageSwitch";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { useI18n } from "@/i18n";
import { demo, useDemo } from "@/state/demo/store";
import { useData, useSession } from "@/state/demo/hooks";
import type { Role } from "@/state/demo/types";
import { cn } from "@/shared/utils/cn";

export const ROLE_META: Record<Role, { icon: typeof Store; en: string; ar: string; descEn: string; descAr: string }> = {
  super_admin: { icon: ShieldCheck, en: "Super Admin", ar: "مدير المنصة", descEn: "Platform, tenants & onboarding", descAr: "المنصة والمستأجرون وطلبات الانضمام" },
  owner: { icon: Store, en: "Café Owner", ar: "صاحب المقهى", descEn: "Dashboard, menu, stock & reports", descAr: "اللوحة والقائمة والمخزون والتقارير" },
  captain: { icon: ConciergeBell, en: "Staff · Captain", ar: "موظف · كابتن", descEn: "Orders, assisted orders & bills", descAr: "الطلبات وطلبات العملاء والفواتير" },
  barista: { icon: ChefHat, en: "Staff · Barista / Kitchen", ar: "موظف · باريستا / مطبخ", descEn: "Station tickets & preparation", descAr: "تذاكر المحطة والتحضير" },
  guest: { icon: Smartphone, en: "Customer Guest", ar: "ضيف (عميل)", descEn: "Table QR ordering on mobile", descAr: "الطلب من الطاولة عبر الهاتف" },
};

export function roleHome(role: Role, tableId?: string): { to: string; params?: Record<string, string> } {
  switch (role) {
    case "super_admin": return { to: "/admin" };
    case "owner": return { to: "/owner" };
    case "captain": return { to: "/staff" };
    case "barista": return { to: "/staff/kitchen" };
    case "guest": return { to: "/t/$tableId", params: { tableId: tableId ?? "tb_zamalek_4" } };
  }
}

export function DemoSwitcher() {
  const hydrated = useHydrated();
  if (!hydrated) return null;
  return (
    <>
      <ProvisioningRunner />
      <DemoSwitcherInner />
    </>
  );
}

function DemoSwitcherInner() {
  const { t, L, dir } = useI18n();
  const [open, setOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const data = useData();
  const session = useSession();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // Lift the floating button above fixed bottom bars (guest basket / staff mobile nav).
  const lift = pathname.startsWith("/t/") ? "bottom-28" : pathname.startsWith("/staff") ? "bottom-20 lg:bottom-4" : "bottom-4";
  // Workspaces with a desktop sidebar: keep the pill off the sidebar's collapse control.
  const side = /^\/(owner|admin|staff)(\/|$)/.test(pathname) ? "start-4 lg:start-auto lg:end-4" : "start-4";

  const readyCafes = data.cafes.filter((c) => data.tenants.some((tn) => tn.cafeId === c.id && tn.status === "active"));
  const branches = data.branches.filter((b) => b.cafeId === session.cafeId);
  const staffForRole = data.staff.filter((s) => s.cafeId === session.cafeId && s.active && (session.role === "captain" ? ["captain", "manager", "cashier"].includes(s.role) : ["barista", "kitchen"].includes(s.role)));

  const go = (role: Role) => {
    demo.setRole(role);
    const s = useDemoSession();
    const table = data.tables.find((tb) => tb.branchId === s.branchId && tb.active);
    const dest = roleHome(role, table?.id);
    setOpen(false);
    navigate(dest as never);
    toast.success(t(`Now viewing as ${ROLE_META[role].en}`, `تعرض الآن كـ ${ROLE_META[role].ar}`));
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn("press fixed z-50 transition-[bottom] duration-300", side, lift, " inline-flex items-center gap-2 rounded-full border border-secondary/40 bg-primary-deep p-2 text-sm sm:pe-4 font-semibold text-on-dark shadow-pop hover:bg-primary print:hidden")}
        aria-label={t("Open demo account switcher", "فتح مبدل حسابات العرض")}
      >
        <span className="grid size-7 place-items-center rounded-full bg-sand text-primary"><FlaskConical className="size-4" /></span>
        <span className="hidden sm:inline">{t("Demo", "عرض تجريبي")} ·</span>
        <span className="hidden max-w-[9rem] truncate sm:inline">{t(ROLE_META[session.role].en, ROLE_META[session.role].ar)}</span>
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side={dir === "rtl" ? "right" : "left"} className="flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-md">
          <SheetHeader className="border-b bg-tint px-6 py-5 text-start">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-warning-soft px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-warning">{t("Prototype tool", "أداة العرض")}</span>
            </div>
            <SheetTitle className="text-xl">{t("Demo account switcher", "مبدل حسابات العرض")}</SheetTitle>
            <SheetDescription>{t("Explore every CafeHub role without real credentials. All data is simulated and saved in this browser.", "استكشف كل أدوار CafeHub بدون بيانات دخول حقيقية. كل البيانات تجريبية ومحفوظة في هذا المتصفح.")}</SheetDescription>
          </SheetHeader>
          <div className="space-y-6 px-6 py-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>{t("Demo café", "المقهى")}</Label>
                <Select value={session.cafeId} onValueChange={(v) => { demo.patchSession({ cafeId: v, branchId: data.branches.find((b) => b.cafeId === v)?.id ?? session.branchId }); demo.setRole(session.role); }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{readyCafes.map((c) => <SelectItem key={c.id} value={c.id}>{L(c.name)}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>{t("Branch", "الفرع")}</Label>
                <Select value={session.branchId} onValueChange={(v) => { demo.patchSession({ branchId: v }); if (session.role === "captain" || session.role === "barista") demo.setRole(session.role); }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{branches.map((b) => <SelectItem key={b.id} value={b.id}>{L(b.name)}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold">{t("Switch role", "تبديل الدور")}</p>
              <ul className="space-y-2">
                {(Object.keys(ROLE_META) as Role[]).map((r) => {
                  const m = ROLE_META[r];
                  const Icon = m.icon;
                  const active = session.role === r;
                  return (
                    <li key={r}>
                      <button onClick={() => go(r)} className={cn("press flex w-full items-center gap-3 rounded-xl border p-3 text-start transition-colors", active ? "border-secondary bg-chip" : "border-border bg-card hover:bg-accent")}>
                        <span className={cn("grid size-10 shrink-0 place-items-center rounded-lg", active ? "bg-primary text-primary-foreground" : "bg-muted text-primary")}><Icon className="size-5" /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold">{t(m.en, m.ar)}</span>
                          <span className="block truncate text-xs text-muted-foreground">{t(m.descEn, m.descAr)}</span>
                        </span>
                        {active && <span className="text-xs font-semibold text-secondary">{t("Current", "الحالي")}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            {(session.role === "captain" || session.role === "barista") && staffForRole.length > 0 && (
              <div className="space-y-1.5">
                <Label>{t("Signed-in staff member", "الموظف المسجل")}</Label>
                <Select value={session.staffId ?? ""} onValueChange={(v) => { const s = data.staff.find((x) => x.id === v); demo.setRole(session.role, { staffId: v, branchId: s?.branchIds[0] }); }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{staffForRole.map((s) => <SelectItem key={s.id} value={s.id}>{s.name} · {L(data.branches.find((b) => b.id === s.branchIds[0])?.name)}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            )}
            <div className="flex flex-wrap gap-2 border-t pt-5">
              <Button variant="outline" onClick={() => { setOpen(false); navigate({ to: "/demo" }); }}><Map />{t("Guided journeys", "مسارات العرض")}</Button>
              <LanguageSwitch className="border border-border" />
              <Button variant="ghost" className="text-destructive hover:bg-danger-soft hover:text-destructive" onClick={() => setConfirmReset(true)}><RotateCcw />{t("Reset demo data", "إعادة ضبط البيانات")}</Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title={t("Reset all demo data?", "إعادة ضبط كل بيانات العرض؟")}
        description={t("Orders, payments, menu edits, registrations and stock changes made in this browser will be replaced with the original seed data.", "سيتم استبدال الطلبات والمدفوعات وتعديلات القائمة والتسجيلات وحركات المخزون في هذا المتصفح بالبيانات الأصلية.")}
        confirmLabel={t("Reset data", "إعادة الضبط")}
        destructive
        onConfirm={() => { demo.reset(); toast.success(t("Demo data restored", "تمت استعادة بيانات العرض")); setOpen(false); navigate({ to: "/demo" }); }}
      />
    </>
  );
}

function useDemoSession() { return useDemo.getState().session; }
