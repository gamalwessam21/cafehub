import { useState } from "react";
import { Clock, MapPin, Pencil, Phone, Plus, Printer, Store } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/layouts/PageHeader";
import { Field } from "@/shared/components/ui/Field";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { useOwnerScope } from "../hooks/scope";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Switch } from "@/shared/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { useI18n } from "@/i18n";
import { demo } from "@/state/demo/store";
import { rangeFor, salesMetrics } from "@/state/demo/selectors";
import type { Branch } from "@/state/demo/types";
import { uid } from "@/state/demo/util";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { hasTenantPermission } from "@/backend/tenant/branch-context";
import { useTenantBranchesQuery, useTenantMeQuery } from "@/backend/query/use-api-queries";
import { useCreateBranchMutation } from "@/backend/query/use-api-mutations";
import { ApiError } from "@/backend/errors/api-error";

export function OwnerBranchesPage() {
  const { t, L, money, num, lang } = useI18n();
  const { data, cafe, branches } = useOwnerScope();
  const isApi = resolveDomainSource("owner") === "api";
  const slug = getActiveTenantSlug();
  const meQ = useTenantMeQuery(slug, isApi);
  const canReadBranches = hasTenantPermission(meQ.data, "branches.read");
  const branchesQuery = useTenantBranchesQuery(slug, isApi && canReadBranches);
  const createBranchMut = useCreateBranchMutation(slug ?? "");
  const [edit, setEdit] = useState<{ b: Branch; isNew: boolean } | null>(null);
  const [apiNewOpen, setApiNewOpen] = useState(false);
  const [apiForm, setApiForm] = useState({ name: "", address: "", contactPhone: "", openingHoursSummary: "08:00 – 01:00" });
  const today = rangeFor("today");

  if (isApi) {
    if (meQ.data && !canReadBranches) {
      return (
        <>
          <PageHeader title={t("Branches", "الفروع")} description={t("Live branches from CafeHub backend.", "الفروع المباشرة من خادم CafeHub.")} />
          <div className="surface-card p-8 text-center text-sm text-muted-foreground">
            {t("Your role does not include permission to manage all branches.", "دورك الحالي لا يتضمن صلاحية إدارة جميع الفروع.")}
          </div>
        </>
      );
    }
    const errMsg = !slug
      ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
      : branchesQuery.error instanceof ApiError
        ? branchesQuery.error.toUserMessage(lang)
        : branchesQuery.isError
          ? t("Failed to load branches.", "تعذر تحميل الفروع.")
          : null;
    const apiBranches = branchesQuery.data?.items ?? [];
    return (
      <>
        <PageHeader
          title={t("Branches", "الفروع")}
          description={t("Live branches from CafeHub backend.", "الفروع المباشرة من خادم CafeHub.")}
          actions={
            slug ? (
              <Button onClick={() => { setApiForm({ name: "", address: "", contactPhone: "", openingHoursSummary: "08:00 – 01:00" }); setApiNewOpen(true); }}>
                <Plus />{t("Add branch", "إضافة فرع")}
              </Button>
            ) : undefined
          }
        />
        <ApiStatusBanner isLoading={branchesQuery.isLoading} errorMessage={errMsg} onRetry={() => void branchesQuery.refetch()} />
        <ul className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          {apiBranches.map((b) => (
            <li key={b.id} className="surface-card p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold">{b.name}</p>
                <StatusBadge status={b.lifecycleStatus} />
              </div>
              {b.address && <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="size-4" />{b.address}</p>}
              {b.contactPhone && <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground" dir="ltr"><Phone className="size-4" />{b.contactPhone}</p>}
            </li>
          ))}
        </ul>
        <Dialog open={apiNewOpen} onOpenChange={setApiNewOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>{t("Add branch", "إضافة فرع")}</DialogTitle></DialogHeader>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!apiForm.name.trim()) { toast.error(t("Enter branch name.", "أدخل اسم الفرع.")); return; }
                createBranchMut.mutate(
                  {
                    name: apiForm.name.trim(),
                    address: apiForm.address.trim() || null,
                    contactPhone: apiForm.contactPhone.trim() || null,
                    openingHoursSummary: apiForm.openingHoursSummary.trim() || null,
                  },
                  {
                    onSuccess: () => { toast.success(t("Branch created", "تم إنشاء الفرع")); setApiNewOpen(false); },
                    onError: (err) => toast.error(err instanceof ApiError ? err.toUserMessage(lang) : t("Failed to create branch.", "تعذر إنشاء الفرع.")),
                  },
                );
              }}
            >
              <Field label={t("Branch name", "اسم الفرع")} required><Input value={apiForm.name} onChange={(e) => setApiForm((x) => ({ ...x, name: e.target.value }))} /></Field>
              <Field label={t("Address", "العنوان")}><Input value={apiForm.address} onChange={(e) => setApiForm((x) => ({ ...x, address: e.target.value }))} /></Field>
              <Field label={t("Phone", "الهاتف")}><Input dir="ltr" value={apiForm.contactPhone} onChange={(e) => setApiForm((x) => ({ ...x, contactPhone: e.target.value }))} /></Field>
              <Field label={t("Hours", "ساعات العمل")}><Input dir="ltr" value={apiForm.openingHoursSummary} onChange={(e) => setApiForm((x) => ({ ...x, openingHoursSummary: e.target.value }))} /></Field>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setApiNewOpen(false)}>{t("Cancel", "إلغاء")}</Button>
                <Button type="submit" disabled={createBranchMut.isPending}>{createBranchMut.isPending ? t("Saving…", "جارٍ الحفظ…") : t("Create branch", "إنشاء الفرع")}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </>
    );
  }
  return (
    <>
      <PageHeader title={t("Branches", "الفروع")} description={t("Each branch has its own tables, staff, stock and local printer.", "لكل فرع طاولاته وفريقه ومخزونه وطابعته المحلية.")}
        actions={<Button onClick={() => setEdit({ b: { id: uid("br"), cafeId: cafe.id, name: { en: "", ar: "" }, address: { en: "", ar: "" }, phone: "", hours: "08:00 – 01:00", status: "active", printer: { connector: "windows", status: "online" } }, isNew: true })}><Plus />{t("Add branch", "إضافة فرع")}</Button>} />
      <ul className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        {branches.map((b, i) => {
          const m = salesMetrics(data, cafe.id, today, b.id);
          const tables = data.tables.filter((x) => x.branchId === b.id);
          const staff = data.staff.filter((s) => s.branchIds.includes(b.id) && s.active);
          return (
            <li key={b.id} className="row-in surface-card overflow-hidden" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-start gap-3 bg-espresso-gradient p-5 text-on-dark">
                <span className="grid size-11 place-items-center rounded-xl bg-on-dark/10"><Store className="size-5" /></span>
                <div className="min-w-0 flex-1"><p className="text-lg font-bold">{L(b.name)}</p><p className="flex items-center gap-1 text-xs opacity-80"><MapPin className="size-3" />{L(b.address)}</p></div>
                <Button size="icon-sm" variant="ghost-dark" onClick={() => setEdit({ b, isNew: false })} aria-label={t("Edit", "تعديل")}><Pencil /></Button>
              </div>
              <div className="grid grid-cols-3 divide-x divide-border text-center rtl:divide-x-reverse">
                <div className="p-3"><p className="num font-bold">{money(m.sales)}</p><p className="text-[11px] text-muted-foreground">{t("Today", "اليوم")}</p></div>
                <div className="p-3"><p className="num font-bold">{num(tables.length)}</p><p className="text-[11px] text-muted-foreground">{t("Tables", "طاولات")}</p></div>
                <div className="p-3"><p className="num font-bold">{num(staff.length)}</p><p className="text-[11px] text-muted-foreground">{t("Staff", "موظفين")}</p></div>
              </div>
              <div className="space-y-3 border-t p-4 text-sm">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground"><span className="flex items-center gap-1"><Phone className="size-3.5" /><span dir="ltr">{b.phone || "—"}</span></span><span className="flex items-center gap-1"><Clock className="size-3.5" /><span dir="ltr">{b.hours}</span></span></div>
                <div className="flex items-center gap-2 rounded-xl bg-muted p-3">
                  <Printer className="size-4" />
                  <div className="flex-1"><p className="font-semibold">{t("Local print connector", "موصل الطباعة المحلي")}</p><p className="text-xs text-muted-foreground">{b.printer.connector === "windows" ? "Windows" : "Android"} · <DemoTag label={t("simulated", "تجريبي")} /></p></div>
                  <StatusBadge status={b.printer.status === "online" ? "online_printer" : "offline_printer"} />
                  <Switch checked={b.printer.status === "online"} onCheckedChange={(v) => { demo.setPrinter(b.id, v ? "online" : "offline"); toast(v ? t("Printer back online — queued jobs printed", "عادت الطابعة — تمت طباعة المهام المعلقة") : t("Printer set offline — new jobs will queue", "الطابعة غير متصلة — ستنتظر المهام الجديدة")); }} aria-label={t("Printer online", "الطابعة متصلة")} />
                </div>
                <label className="flex items-center justify-between"><span>{b.status === "active" ? <StatusBadge status="active" /> : <StatusBadge status="inactive" />}</span><span className="flex items-center gap-2 text-xs">{t("Accepting orders", "يستقبل الطلبات")}<Switch checked={b.status === "active"} onCheckedChange={(v) => { demo.upsert("branches", { ...b, status: v ? "active" : "inactive" }, v ? { en: "Activated branch", ar: "تفعيل فرع" } : { en: "Deactivated branch", ar: "إيقاف فرع" }); }} /></span></label>
              </div>
            </li>
          );
        })}
      </ul>
      <BranchDialog edit={edit} onClose={() => setEdit(null)} />
    </>
  );
}

function BranchDialog({ edit, onClose }: { edit: { b: Branch; isNew: boolean } | null; onClose: () => void }) {
  const { t } = useI18n();
  const [b, setB] = useState<Branch | null>(null);
  const [err, setErr] = useState<Record<string, string>>({});
  if (edit && b?.id !== edit.b.id) { setB(edit.b); setErr({}); }
  const save = () => {
    if (!b) return;
    const e: Record<string, string> = {};
    if (!b.name.en.trim() || !b.name.ar.trim()) e.name = t("Both names are required.", "الاسمان مطلوبان.");
    if (!b.address.en.trim() && !b.address.ar.trim()) e.address = t("Add an address.", "أضف العنوان.");
    if (b.phone && !/^\+?[\d\s-]{8,}$/.test(b.phone)) e.phone = t("Enter a valid phone number.", "أدخل رقم هاتف صحيح.");
    setErr(e);
    if (Object.keys(e).length) return;
    demo.upsert("branches", { ...b, address: { en: b.address.en || b.address.ar, ar: b.address.ar || b.address.en } }, edit?.isNew ? { en: "Added branch", ar: "إضافة فرع" } : { en: "Updated branch", ar: "تعديل فرع" });
    toast.success(edit?.isNew ? t("Branch added — add its tables next", "تمت إضافة الفرع — أضف طاولاته الآن") : t("Branch saved", "تم حفظ الفرع"));
    onClose(); setB(null);
  };
  return (
    <Dialog open={!!edit} onOpenChange={(o) => { if (!o) { onClose(); setB(null); } }}>
      <DialogContent className="rounded-2xl sm:max-w-lg">
        <DialogHeader className="text-start"><DialogTitle>{edit?.isNew ? t("Add branch", "إضافة فرع") : t("Edit branch", "تعديل الفرع")}</DialogTitle></DialogHeader>
        {b && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("Name (English)", "الاسم (إنجليزي)")} required error={err.name}><Input dir="ltr" value={b.name.en} onChange={(e) => setB({ ...b, name: { ...b.name, en: e.target.value } })} /></Field>
            <Field label={t("Name (Arabic)", "الاسم (عربي)")} required><Input dir="rtl" value={b.name.ar} onChange={(e) => setB({ ...b, name: { ...b.name, ar: e.target.value } })} /></Field>
            <Field label={t("Address (English)", "العنوان (إنجليزي)")} error={err.address}><Input dir="ltr" value={b.address.en} onChange={(e) => setB({ ...b, address: { ...b.address, en: e.target.value } })} /></Field>
            <Field label={t("Address (Arabic)", "العنوان (عربي)")}><Input dir="rtl" value={b.address.ar} onChange={(e) => setB({ ...b, address: { ...b.address, ar: e.target.value } })} /></Field>
            <Field label={t("Phone", "الهاتف")} error={err.phone}><Input dir="ltr" inputMode="tel" value={b.phone} onChange={(e) => setB({ ...b, phone: e.target.value })} placeholder="+20 10 0000 0000" /></Field>
            <Field label={t("Opening hours", "مواعيد العمل")}><Input dir="ltr" value={b.hours} onChange={(e) => setB({ ...b, hours: e.target.value })} /></Field>
            <Field label={t("Print connector", "موصل الطباعة")} className="sm:col-span-2"><Select value={b.printer.connector} onValueChange={(v) => setB({ ...b, printer: { ...b.printer, connector: v as "windows" | "android" } })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="windows">{t("Windows desktop connector", "موصل ويندوز")}</SelectItem><SelectItem value="android">{t("Android device connector", "موصل أندرويد")}</SelectItem></SelectContent></Select></Field>
          </div>
        )}
        <DialogFooter className="gap-2"><Button variant="outline" onClick={onClose}>{t("Cancel", "إلغاء")}</Button><Button onClick={save}>{t("Save", "حفظ")}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
