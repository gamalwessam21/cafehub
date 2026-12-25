import { useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Copy, ExternalLink, Pencil, Plus, Printer, QrCode as QrIcon, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/layouts/PageHeader";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { Field } from "@/shared/components/ui/Field";
import { ConfirmDialog } from "@/shared/components/ui/ConfirmDialog";
import { QrCode } from "@/shared/components/ui/QrCard";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { useOwnerScope } from "../hooks/scope";
import { printQrSheet } from "../utils/printQr";
import { tableUrl } from "@/shared/utils/table-url";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Switch } from "@/shared/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { useI18n } from "@/i18n";
import { demo, useDemo } from "@/state/demo/store";
import type { Table } from "@/state/demo/types";
import { randomCode } from "@/state/demo/util";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { hasTenantPermission, resolveOptionalBranchId, useSelectedBranchFilter } from "@/backend/tenant/branch-context";
import { useTenantBranchesQuery, useTenantMeQuery, useTenantTablesQuery } from "@/backend/query/use-api-queries";
import { ApiError } from "@/backend/errors/api-error";

export function OwnerTablesPage() {
  const isApi = resolveDomainSource("owner") === "api";
  if (isApi) return <ApiOwnerTables />;
  return <DemoOwnerTables />;
}

function ApiOwnerTables() {
  const { t, lang, num } = useI18n();
  const slug = getActiveTenantSlug();
  const [branchFilter, setBranchFilter] = useSelectedBranchFilter(slug);
  const meQ = useTenantMeQuery(slug, true);
  const canReadBranches = hasTenantPermission(meQ.data, "branches.read");
  const branchesQ = useTenantBranchesQuery(slug, !meQ.data?.branchId && canReadBranches);
  const branches = useMemo(() => branchesQ.data?.items ?? [], [branchesQ.data?.items]);

  // Never silently pick branch #1 when multiple branches exist and "All" is selected.
  const activeBranchId = useMemo(() => {
    if (meQ.data?.branchId) return meQ.data.branchId;
    const explicit = resolveOptionalBranchId(branchFilter, branches);
    if (explicit) return explicit;
    return branches.length === 1 ? branches[0].id : null;
  }, [meQ.data?.branchId, branchFilter, branches]);

  const tablesQ = useTenantTablesQuery(slug, activeBranchId, Boolean(activeBranchId));
  const anyErr = branchesQ.error ?? tablesQ.error;
  const errMsg = !slug
    ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
    : anyErr instanceof ApiError
      ? anyErr.toUserMessage(lang)
      : anyErr
        ? t("Failed to load tables.", "تعذر تحميل الطاولات.")
        : null;
  const apiTables = tablesQ.data?.items ?? [];
  const needsBranchChoice = !branchesQ.isLoading && !branchesQ.isError && !activeBranchId && branches.length > 1;
  const branchLabel = activeBranchId ? (branches.find((b) => b.id === activeBranchId)?.name ?? activeBranchId) : null;

  return (
    <>
      <PageHeader
        title={t("Tables & QR codes", "الطاولات وأكواد QR")}
        description={t("Live tables synced from CafeHub backend per branch.", "الطاولات المباشرة المتزامنة مع خادم CafeHub لكل فرع.")}
        actions={
          !meQ.data?.branchId && branches.length > 1 ? (
            <Select value={activeBranchId ?? ""} onValueChange={(v) => setBranchFilter(v)}>
              <SelectTrigger className="w-52">
                <SelectValue placeholder={t("Select a branch", "اختر فرعًا")} />
              </SelectTrigger>
              <SelectContent>
                {branches.map((b) => (
                  <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : undefined
        }
      />

      <ApiStatusBanner
        isLoading={branchesQ.isLoading || (Boolean(activeBranchId) && tablesQ.isLoading)}
        errorMessage={errMsg}
        onRetry={() => void (activeBranchId ? tablesQ.refetch() : branchesQ.refetch())}
      />

      {needsBranchChoice ? (
        <EmptyState
          icon={QrIcon}
          title={t("Select a branch to view tables", "اختر فرعًا لعرض الطاولات")}
          description={t("Tables are managed per branch. Choose a specific branch above instead of showing only the first branch.", "تُدار الطاولات لكل فرع. اختر فرعًا محددًا من القائمة أعلاه بدل عرض الفرع الأول فقط.")}
        />
      ) : !branchesQ.isLoading && !tablesQ.isLoading && !anyErr && activeBranchId && apiTables.length === 0 ? (
        <EmptyState icon={QrIcon} title={t("No tables found for this branch", "لا توجد طاولات في هذا الفرع")} />
      ) : apiTables.length > 0 ? (
        <>
          {branchLabel && (
            <p className="mb-3 text-sm text-muted-foreground">
              {branchLabel} · <span className="num">{num(apiTables.length)}</span> {t("tables", "طاولة")}
            </p>
          )}
          <div className="surface-card divide-y">
            {apiTables.map((tb) => (
              <div key={tb.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                <div>
                  <span className="font-semibold">{t("Table", "طاولة")} {tb.label ?? tb.number}</span>
                  {"area" in tb && tb.area ? (
                    <span className="ms-2 text-xs text-muted-foreground">{String(tb.area)}</span>
                  ) : null}
                </div>
                <StatusBadge status={String(tb.status).toLowerCase()} label={String(tb.status)} />
              </div>
            ))}
          </div>
        </>
      ) : null}
    </>
  );
}

function DemoOwnerTables() {
  const { t, L, num } = useI18n();
  const { data, cafe, branches, branchId } = useOwnerScope();
  const [br, setBr] = useState(branchId ?? branches[0]?.id ?? "");
  const activeBranch = branchId ?? br;
  const tables = data.tables.filter((x) => x.branchId === activeBranch).sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
  const [qr, setQr] = useState<Table | null>(null);
  const [edit, setEdit] = useState<{ tb: Table; isNew: boolean } | null>(null);
  const [del, setDel] = useState<Table | null>(null);
  const [reissue, setReissue] = useState<Table | null>(null);
  const [bulk, setBulk] = useState(false);
  const branch = branches.find((b) => b.id === activeBranch);
  const qrRef = useRef<HTMLDivElement>(null);
  const hasOpen = (id: string) => data.orders.some((o) => o.tableId === id && ["pending", "accepted", "preparing", "ready"].includes(o.status));

  const newTable = (label: string): Table => ({ id: `tb_${activeBranch.replace(/^br_/, "")}_${randomCode(4).toLowerCase()}`, branchId: activeBranch, label, seats: 4, area: { en: "Main hall", ar: "الصالة الرئيسية" }, active: true, qrVersion: 1, qrToken: randomCode(10) });
  const printAll = () => {
    const nodes = document.querySelectorAll<HTMLElement>("[data-table-qr]");
    const items = Array.from(nodes).map((n) => ({ title: `${t("Table", "طاولة")} ${n.dataset.label}`, subtitle: `${L(cafe.name)} · ${t("Scan to order", "امسح للطلب")}`, svg: n.querySelector("svg")?.outerHTML ?? "" }));
    if (!printQrSheet(items, `${L(cafe.name)} — ${L(branch?.name)}`)) toast.error(t("Allow pop-ups to print.", "اسمح بالنوافذ المنبثقة للطباعة."));
  };

  return (
    <>
      <PageHeader title={t("Tables & QR codes", "الطاولات وأكواد QR")} description={t("Each table has its own QR. Reissuing a QR disables the old printed code.", "لكل طاولة كود QR خاص. إعادة الإصدار تعطل الكود المطبوع القديم.")}
        actions={<>
          {!branchId && <Select value={br} onValueChange={setBr}><SelectTrigger className="w-48"><SelectValue /></SelectTrigger><SelectContent>{branches.map((b) => <SelectItem key={b.id} value={b.id}>{L(b.name)}</SelectItem>)}</SelectContent></Select>}
          <Button variant="outline" onClick={printAll} disabled={!tables.length}><Printer />{t("Print all", "طباعة الكل")}</Button>
          <Button variant="cream" onClick={() => setBulk(true)}>{t("Add several", "إضافة عدة طاولات")}</Button>
          <Button onClick={() => setEdit({ tb: newTable(String(tables.length + 1)), isNew: true })}><Plus />{t("Add table", "إضافة طاولة")}</Button>
        </>} />
      <p className="mb-4 text-sm text-muted-foreground">{L(branch?.name)} · {num(tables.length)} {t("tables", "طاولة")} · {num(tables.filter((x) => x.active).length)} {t("active", "مفعّلة")}</p>
      {tables.length === 0 ? <EmptyState icon={QrIcon} title={t("No tables yet", "لا توجد طاولات")} description={t("Add tables to generate their QR codes.", "أضف الطاولات لإنشاء أكواد QR.")} /> : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {tables.map((tb, i) => (
            <li key={tb.id} className="row-in surface-card p-4" style={{ animationDelay: `${Math.min(i, 12) * 25}ms` }}>
              <div className="flex items-start gap-3">
                <button onClick={() => setQr(tb)} className="press shrink-0" aria-label={t("Show QR", "عرض QR")} data-table-qr data-label={tb.label}><QrCode value={tableUrl(tb)} size={72} className="p-1.5" /></button>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2"><p className="text-lg font-bold">{t("Table", "طاولة")} {tb.label}</p><button onClick={() => setEdit({ tb, isNew: false })} className="press grid size-8 place-items-center rounded-lg hover:bg-muted" aria-label={t("Edit", "تعديل")}><Pencil className="size-4" /></button></div>
                  <p className="text-xs text-muted-foreground">{L(tb.area)} · {tb.seats} {t("seats", "مقاعد")}</p>
                  <p className="num mt-1 text-[11px] text-muted-foreground">QR v{tb.qrVersion}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">{tb.active ? <StatusBadge status="active" /> : <StatusBadge status="inactive" />}{hasOpen(tb.id) && <StatusBadge status="preparing" label={t("Open order", "طلب مفتوح")} />}</div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={!!qr} onOpenChange={(o) => !o && setQr(null)}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          {qr && (<>
            <DialogHeader className="text-start"><DialogTitle>{t("Table", "طاولة")} {qr.label}</DialogTitle><DialogDescription>{L(branch?.name)} · QR v{qr.qrVersion}</DialogDescription></DialogHeader>
            <div ref={qrRef} className="flex flex-col items-center gap-3 rounded-2xl bg-cream-gradient p-6">
              <QrCode value={tableUrl(qr)} size={200} />
              <p className="font-bold">{L(cafe.name)}</p><p className="text-xs text-muted-foreground">{t("Scan to view the menu and order", "امسح لعرض القائمة والطلب")}</p>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-muted p-2 text-xs"><code className="flex-1 truncate" dir="ltr">{tableUrl(qr)}</code><Button size="icon-sm" variant="ghost" aria-label={t("Copy link", "نسخ الرابط")} onClick={() => { navigator.clipboard?.writeText(tableUrl(qr)); toast.success(t("Link copied", "تم نسخ الرابط")); }}><Copy /></Button></div>
            {!qr.active && <p className="text-xs text-warning">{t("This table is inactive — guests scanning it will see a closed message.", "هذه الطاولة غير مفعلة — سيرى الضيوف رسالة إغلاق.")}</p>}
            <DialogFooter className="flex-wrap gap-2 sm:justify-between">
              <Button variant="ghost" onClick={() => setReissue(qr)}><RefreshCw />{t("Reissue QR", "إعادة إصدار")}</Button>
              <div className="flex gap-2">
                <Button variant="outline" asChild><Link to="/t/$tableId" params={{ tableId: qr.id }} search={{ v: qr.qrToken }} target="_blank"><ExternalLink />{t("Open", "فتح")}</Link></Button>
                <Button onClick={() => { const svg = qrRef.current?.querySelector("svg")?.outerHTML ?? ""; if (!printQrSheet([{ title: `${t("Table", "طاولة")} ${qr.label}`, subtitle: `${L(cafe.name)} · ${t("Scan to order", "امسح للطلب")}`, svg }], L(cafe.name))) toast.error(t("Allow pop-ups to print.", "اسمح بالنوافذ المنبثقة للطباعة.")); }}><Printer />{t("Print", "طباعة")}</Button>
              </div>
            </DialogFooter>
          </>)}
        </DialogContent>
      </Dialog>

      <TableDialog edit={edit} onClose={() => setEdit(null)} onDelete={(tb) => { setEdit(null); setDel(tb); }} existing={tables} />
      <ConfirmDialog open={!!reissue} onOpenChange={(o) => !o && setReissue(null)} title={t("Reissue this QR code?", "إعادة إصدار كود QR؟")} description={t("The currently printed QR will stop working immediately. Print and place the new one on the table.", "سيتوقف الكود المطبوع حاليًا فورًا. اطبع الكود الجديد وضعه على الطاولة.")} confirmLabel={t("Reissue", "إعادة الإصدار")} onConfirm={() => { if (!reissue) return; demo.reprintTableQr(reissue.id); setQr(demoTable(reissue.id)); toast.success(t("New QR issued — old code disabled", "تم إصدار كود جديد وتعطيل القديم")); }} />
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} destructive title={t("Delete this table?", "حذف هذه الطاولة؟")} description={del && hasOpen(del.id) ? t("This table has open orders. Deactivate it instead.", "هذه الطاولة عليها طلبات مفتوحة. أوقفها بدلًا من الحذف.") : t("Its QR code will stop working.", "سيتوقف كود QR الخاص بها.")} confirmLabel={t("Delete", "حذف")} onConfirm={() => { if (!del) return; if (hasOpen(del.id)) { toast.error(t("Table has open orders", "الطاولة عليها طلبات مفتوحة")); return; } demo.remove("tables", del.id, { en: "Deleted table", ar: "حذف طاولة" }); toast(t("Table deleted", "تم حذف الطاولة")); }} />
      <BulkDialog open={bulk} onOpenChange={setBulk} onCreate={(n, start) => { for (let k = 0; k < n; k++) demo.upsert("tables", newTable(String(start + k))); toast.success(t(`${n} tables added`, `تمت إضافة ${n} طاولة`)); }} start={tables.length + 1} />
    </>
  );
}

function demoTable(id: string) { return useDemo.getState().data.tables.find((x) => x.id === id) ?? null; }

function TableDialog({ edit, onClose, onDelete, existing }: { edit: { tb: Table; isNew: boolean } | null; onClose: () => void; onDelete: (t: Table) => void; existing: Table[] }) {
  const { t } = useI18n();
  const [tb, setTb] = useState<Table | null>(null);
  const [err, setErr] = useState("");
  if (edit && tb?.id !== edit.tb.id) { setTb(edit.tb); setErr(""); }
  return (
    <Dialog open={!!edit} onOpenChange={(o) => { if (!o) { onClose(); setTb(null); } }}>
      <DialogContent className="rounded-2xl">
        <DialogHeader className="text-start"><DialogTitle>{edit?.isNew ? t("Add table", "إضافة طاولة") : t("Edit table", "تعديل الطاولة")}</DialogTitle></DialogHeader>
        {tb && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("Table label", "اسم/رقم الطاولة")} required error={err}><Input value={tb.label} onChange={(e) => { setTb({ ...tb, label: e.target.value }); setErr(""); }} /></Field>
            <Field label={t("Seats", "المقاعد")}><Input type="number" min={1} value={tb.seats} onChange={(e) => setTb({ ...tb, seats: Number(e.target.value) })} /></Field>
            <Field label={t("Area (English)", "المنطقة (إنجليزي)")}><Input dir="ltr" value={tb.area.en} onChange={(e) => setTb({ ...tb, area: { ...tb.area, en: e.target.value } })} /></Field>
            <Field label={t("Area (Arabic)", "المنطقة (عربي)")}><Input dir="rtl" value={tb.area.ar} onChange={(e) => setTb({ ...tb, area: { ...tb.area, ar: e.target.value } })} /></Field>
            <label className="flex items-center justify-between rounded-xl border p-3 sm:col-span-2"><span className="text-sm">{t("Active — accepts QR orders", "مفعّلة — تستقبل طلبات QR")}</span><Switch checked={tb.active} onCheckedChange={(v) => setTb({ ...tb, active: v })} /></label>
          </div>
        )}
        <DialogFooter className="gap-2 sm:justify-between">
          {!edit?.isNew && tb ? <Button variant="ghost" className="text-destructive" onClick={() => onDelete(tb)}><Trash2 />{t("Delete", "حذف")}</Button> : <span />}
          <div className="flex gap-2"><Button variant="outline" onClick={onClose}>{t("Cancel", "إلغاء")}</Button><Button onClick={() => {
            if (!tb) return;
            if (!tb.label.trim()) { setErr(t("Label is required.", "الاسم مطلوب.")); return; }
            if (existing.some((x) => x.id !== tb.id && x.label.trim().toLowerCase() === tb.label.trim().toLowerCase())) { setErr(t("Another table in this branch uses this label.", "طاولة أخرى في الفرع بنفس الاسم.")); return; }
            demo.upsert("tables", tb, edit?.isNew ? { en: "Added table", ar: "إضافة طاولة" } : { en: "Updated table", ar: "تعديل طاولة" });
            toast.success(t("Table saved", "تم حفظ الطاولة")); onClose(); setTb(null);
          }}>{t("Save", "حفظ")}</Button></div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function BulkDialog({ open, onOpenChange, onCreate, start }: { open: boolean; onOpenChange: (o: boolean) => void; onCreate: (n: number, start: number) => void; start: number }) {
  const { t } = useI18n();
  const [n, setN] = useState(4);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-sm">
        <DialogHeader className="text-start"><DialogTitle>{t("Add several tables", "إضافة عدة طاولات")}</DialogTitle><DialogDescription>{t(`Numbered from ${start}.`, `بالترقيم من ${start}.`)}</DialogDescription></DialogHeader>
        <Field label={t("How many?", "كم طاولة؟")} error={n < 1 || n > 40 ? t("Between 1 and 40.", "بين 1 و 40.") : undefined}><Input type="number" min={1} max={40} value={n} onChange={(e) => setN(Number(e.target.value))} /></Field>
        <DialogFooter><Button onClick={() => { if (n < 1 || n > 40) return; onCreate(n, start); onOpenChange(false); }}>{t("Create tables", "إنشاء الطاولات")}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
