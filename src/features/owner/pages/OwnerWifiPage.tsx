import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2, Wifi } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Section } from "@/shared/components/layouts/PageHeader";
import { Field } from "@/shared/components/ui/Field";
import { StatCard } from "@/shared/components/ui/StatCard";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { ConfirmDialog } from "@/shared/components/ui/ConfirmDialog";
import { QrCode } from "@/shared/components/ui/QrCard";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { useOwnerScope, useRange } from "../hooks/scope";
import { RangeTabs } from "../components/RangeTabs";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Switch } from "@/shared/components/ui/switch";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { useI18n } from "@/i18n";
import { demo } from "@/state/demo/store";
import { wifiPerformance } from "@/state/demo/selectors";
import type { WifiPackage } from "@/state/demo/types";
import { uid } from "@/state/demo/util";
import { cn } from "@/shared/utils/cn";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { useTenantWifiPackagesQuery } from "@/backend/query/use-api-queries";
import { ApiError } from "@/backend/errors/api-error";

export function OwnerWifiPage() {
  const { t, L, money, num, relative, lang } = useI18n();
  const isApi = resolveDomainSource("owner") === "api";
  const slug = getActiveTenantSlug();
  const wifiQ = useTenantWifiPackagesQuery(slug, isApi);

  if (isApi) {
    const errMsg = !slug
      ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
      : wifiQ.error instanceof ApiError
        ? wifiQ.error.toUserMessage(lang)
        : wifiQ.isError
          ? t("Failed to load Wi-Fi packages.", "تعذر تحميل باقات الواي فاي.")
          : null;
    const pkgs = wifiQ.data?.items ?? [];
    return (
      <>
        <PageHeader title={t("Wi-Fi packages", "باقات الواي فاي")} description={t("Live Wi-Fi packages from CafeHub backend.", "باقات الواي فاي المباشرة من خادم CafeHub.")} />
        <ApiStatusBanner isLoading={wifiQ.isLoading} errorMessage={errMsg} onRetry={() => void wifiQ.refetch()} />
        <div className="surface-card divide-y">
          {pkgs.map((p) => (
            <div key={p.id} className="flex items-center justify-between px-4 py-3 text-sm">
              <span className="font-semibold">{p.name}</span>
              <span className="num text-muted-foreground">{money(Number(p.price))}</span>
            </div>
          ))}
        </div>
      </>
    );
  }
  const { data, cafe, branchId } = useOwnerScope();
  const { key, setKey, range } = useRange("30d");
  const pkgs = data.wifiPackages.filter((w) => w.cafeId === cafe.id);
  const perf = useMemo(() => wifiPerformance(data, cafe.id, range, branchId), [data, cafe.id, range, branchId]);
  const [edit, setEdit] = useState<{ p: WifiPackage; isNew: boolean } | null>(null);
  const [del, setDel] = useState<WifiPackage | null>(null);
  const [ssid, setSsid] = useState(cafe.freeWifi.ssid);
  const [pw, setPw] = useState(cafe.freeWifi.password);
  const [q, setQ] = useState("");
  const tokens = data.wifiTokens.filter((tk) => data.orders.find((o) => o.id === tk.orderId)?.cafeId === cafe.id).filter((tk) => !q || tk.code.toLowerCase().includes(q.toLowerCase())).slice(-30).reverse();
  const wifiString = `WIFI:T:WPA;S:${cafe.freeWifi.ssid};P:${cafe.freeWifi.password};;`;

  return (
    <>
      <PageHeader title={t("WiFi", "الواي فاي")} description={t("Offer free WiFi with a QR, or sell paid packages that issue a unique token after payment.", "قدّم واي فاي مجاني عبر QR، أو بع باقات مدفوعة تُصدر كودًا فريدًا بعد الدفع.")} actions={<DemoTag label={t("Network access simulated", "الاتصال بالشبكة تجريبي")} />} />
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        {(["free", "paid"] as const).map((pol) => (
          <button key={pol} onClick={() => { if (cafe.wifiPolicy !== pol) { demo.updateCafe(cafe.id, { wifiPolicy: pol }); toast.success(pol === "free" ? t("Free WiFi enabled — guests see the WiFi QR", "تم تفعيل الواي فاي المجاني") : t("Paid WiFi enabled — packages appear in the guest menu", "تم تفعيل الواي فاي المدفوع — تظهر الباقات للضيف")); } }}
            className={cn("press surface-card flex items-start gap-4 p-5 text-start transition-all", cafe.wifiPolicy === pol ? "ring-2 ring-secondary" : "opacity-80 hover:opacity-100")} aria-pressed={cafe.wifiPolicy === pol}>
            <span className={cn("grid size-11 place-items-center rounded-xl", cafe.wifiPolicy === pol ? "bg-primary text-primary-foreground" : "bg-muted")}><Wifi className="size-5" /></span>
            <div className="flex-1"><p className="font-bold">{pol === "free" ? t("Free WiFi", "واي فاي مجاني") : t("Paid WiFi packages", "باقات واي فاي مدفوعة")}</p><p className="text-sm text-muted-foreground">{pol === "free" ? t("Guests join with a WiFi QR code.", "ينضم الضيوف عبر كود QR.") : t("Guests add a package to their order; token issued once fully paid.", "يضيف الضيف الباقة لطلبه؛ ويصدر الكود بعد السداد الكامل.")}</p></div>
            {cafe.wifiPolicy === pol && <StatusBadge status="active" />}
          </button>
        ))}
      </div>

      {cafe.wifiPolicy === "free" ? (
        <Section title={t("Free WiFi QR", "QR الواي فاي المجاني")}>
          <div className="grid items-center gap-6 md:grid-cols-[auto_1fr]">
            <QrCode value={wifiString} size={170} />
            <div className="grid max-w-md gap-4">
              <Field label={t("Network name (SSID)", "اسم الشبكة")}><Input dir="ltr" value={ssid} onChange={(e) => setSsid(e.target.value)} /></Field>
              <Field label={t("Password", "كلمة المرور")} error={pw.length > 0 && pw.length < 8 ? t("At least 8 characters.", "8 أحرف على الأقل.") : undefined}><Input dir="ltr" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
              <Button className="w-fit" onClick={() => { if (!ssid.trim() || pw.length < 8) { toast.error(t("Enter a network name and an 8+ character password.", "أدخل اسم الشبكة وكلمة مرور من 8 أحرف.")); return; } demo.updateCafe(cafe.id, { freeWifi: { ssid, password: pw } }); toast.success(t("WiFi QR updated", "تم تحديث QR الواي فاي")); }}>{t("Save & regenerate QR", "حفظ وتحديث QR")}</Button>
            </div>
          </div>
        </Section>
      ) : (
        <>
          <div className="mb-4 flex justify-end"><RangeTabs value={key} onChange={setKey} /></div>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <StatCard icon={Wifi} tone="dark" label={t("WiFi sales", "مبيعات الواي فاي")} value={perf.reduce((s, p) => s + p.sales, 0)} format={(n) => money(n)} />
            <StatCard icon={Wifi} label={t("Packages sold", "الباقات المباعة")} value={perf.reduce((s, p) => s + p.count, 0)} format={(n) => num(n)} delay={60} />
            <StatCard icon={Wifi} label={t("Tokens issued", "الأكواد الصادرة")} value={tokens.length} format={(n) => num(n)} delay={120} hint={t("Last 30 tokens shown below.", "آخر 30 كودًا بالأسفل.")} />
          </div>
          <div className="grid gap-6 xl:grid-cols-2">
            <Section title={t("Packages", "الباقات")} actions={<Button size="sm" onClick={() => setEdit({ p: { id: uid("wf"), cafeId: cafe.id, name: { en: "", ar: "" }, minutes: 60, price: 0, active: true }, isNew: true })}><Plus />{t("Add package", "إضافة باقة")}</Button>}>
              <ul className="space-y-2">
                {pkgs.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 rounded-xl border p-3">
                    <span className="grid size-10 place-items-center rounded-lg bg-info-soft text-info"><Wifi className="size-4" /></span>
                    <div className="flex-1"><p className="font-semibold">{L(p.name)}</p><p className="num text-xs text-muted-foreground">{p.minutes >= 60 ? `${p.minutes / 60} ${t("h", "ساعة")}` : `${p.minutes} ${t("min", "د")}`} · {money(p.price)} · {num(perf.find((x) => x.name.en === p.name.en)?.count ?? 0)} {t("sold", "مباعة")}</p></div>
                    <Switch checked={p.active} onCheckedChange={(v) => demo.upsert("wifiPackages", { ...p, active: v }, { en: v ? "Activated WiFi package" : "Deactivated WiFi package", ar: v ? "تفعيل باقة واي فاي" : "إيقاف باقة واي فاي" })} aria-label={t("Active", "مفعّل")} />
                    <Button size="icon-sm" variant="ghost" onClick={() => setEdit({ p, isNew: false })} aria-label={t("Edit", "تعديل")}><Pencil /></Button>
                    <Button size="icon-sm" variant="ghost" onClick={() => setDel(p)} aria-label={t("Delete", "حذف")}><Trash2 /></Button>
                  </li>
                ))}
                {!pkgs.length && <p className="text-sm text-muted-foreground">{t("No packages yet.", "لا توجد باقات بعد.")}</p>}
              </ul>
            </Section>
            <Section title={t("Issued tokens", "الأكواد الصادرة")} actions={<div className="relative"><Search className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="h-9 w-40 ps-8" placeholder={t("Find token", "بحث بالكود")} value={q} onChange={(e) => setQ(e.target.value)} dir="ltr" /></div>}>
              <ul className="max-h-80 space-y-1.5 overflow-y-auto">
                {tokens.map((tk) => {
                  const o = data.orders.find((x) => x.id === tk.orderId);
                  return (
                    <li key={tk.id} className="flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-muted">
                      <code className="font-mono font-bold tracking-wider" dir="ltr">{tk.code}</code>
                      <span className="flex-1 truncate text-xs text-muted-foreground">#{o?.number} · {Math.round(tk.minutes / 60)}{t("h", " ساعة")} · {relative(tk.issuedAt)}</span>
                      <StatusBadge status={tk.status} />
                      {tk.status === "issued" && <Button size="sm" variant="ghost" onClick={() => { demo.activateToken(tk.id); toast.success(t("Token activated (simulated)", "تم تفعيل الكود (تجريبي)")); }}>{t("Activate", "تفعيل")}</Button>}
                    </li>
                  );
                })}
                {!tokens.length && <p className="text-sm text-muted-foreground">{t("No tokens found.", "لا توجد أكواد.")}</p>}
              </ul>
            </Section>
          </div>
        </>
      )}
      <PackageDialog edit={edit} onClose={() => setEdit(null)} />
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} destructive title={t("Delete this package?", "حذف هذه الباقة؟")} description={t("Already-issued tokens stay valid.", "الأكواد الصادرة تظل صالحة.")} confirmLabel={t("Delete", "حذف")} onConfirm={() => { if (del) { demo.remove("wifiPackages", del.id, { en: "Deleted WiFi package", ar: "حذف باقة واي فاي" }); toast(t("Package deleted", "تم حذف الباقة")); } }} />
    </>
  );
}

function PackageDialog({ edit, onClose }: { edit: { p: WifiPackage; isNew: boolean } | null; onClose: () => void }) {
  const { t } = useI18n();
  const [p, setP] = useState<WifiPackage | null>(null);
  const [err, setErr] = useState("");
  if (edit && p?.id !== edit.p.id) { setP(edit.p); setErr(""); }
  return (
    <Dialog open={!!edit} onOpenChange={(o) => { if (!o) { onClose(); setP(null); } }}>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader className="text-start"><DialogTitle>{edit?.isNew ? t("Add WiFi package", "إضافة باقة واي فاي") : t("Edit package", "تعديل الباقة")}</DialogTitle></DialogHeader>
        {p && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("Name (English)", "الاسم (إنجليزي)")} required error={err}><Input dir="ltr" value={p.name.en} onChange={(e) => setP({ ...p, name: { ...p.name, en: e.target.value } })} /></Field>
            <Field label={t("Name (Arabic)", "الاسم (عربي)")} required><Input dir="rtl" value={p.name.ar} onChange={(e) => setP({ ...p, name: { ...p.name, ar: e.target.value } })} /></Field>
            <Field label={t("Duration (minutes)", "المدة (دقائق)")}><Input type="number" min={15} step={15} value={p.minutes} onChange={(e) => setP({ ...p, minutes: Number(e.target.value) })} /></Field>
            <Field label={t("Price (EGP)", "السعر (ج.م)")}><Input type="number" min={1} value={p.price || ""} onChange={(e) => setP({ ...p, price: Number(e.target.value) })} /></Field>
          </div>
        )}
        <DialogFooter className="gap-2"><Button variant="outline" onClick={onClose}>{t("Cancel", "إلغاء")}</Button><Button onClick={() => { if (!p) return; if (!p.name.en.trim() || !p.name.ar.trim() || !(p.price > 0) || !(p.minutes >= 15)) { setErr(t("Names, a price and at least 15 minutes are required.", "الأسماء والسعر و15 دقيقة على الأقل مطلوبة.")); return; } demo.upsert("wifiPackages", p, edit?.isNew ? { en: "Added WiFi package", ar: "إضافة باقة واي فاي" } : { en: "Updated WiFi package", ar: "تعديل باقة واي فاي" }); toast.success(t("Package saved", "تم حفظ الباقة")); onClose(); setP(null); }}>{t("Save", "حفظ")}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
