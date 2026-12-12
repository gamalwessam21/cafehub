import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, FileImage, Loader2, Plus, ScanText, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/layouts/PageHeader";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { useOwnerScope } from "../hooks/scope";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Progress } from "@/shared/components/ui/progress";
import { useI18n } from "@/i18n";
import { demo } from "@/state/demo/store";
import { DEMO } from "@/state/demo/config";
import { uid } from "@/state/demo/util";
import { cn } from "@/shared/utils/cn";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { useTenantMenuImportsQuery } from "@/backend/query/use-api-queries";
import { ApiError } from "@/backend/errors/api-error";

type Row = { id: string; en: string; ar: string; category: string; price: number; confidence: number };

export function OwnerMenuImportPage() {
  const { t, pct, lang } = useI18n();
  const { cafe } = useOwnerScope();
  const isApi = resolveDomainSource("owner") === "api";
  const slug = getActiveTenantSlug();
  const importsQ = useTenantMenuImportsQuery(slug, isApi);
  const nav = useNavigate();
  const [file, setFile] = useState<{ name: string; url: string } | null>(null);
  const [phase, setPhase] = useState<"upload" | "scanning" | "review">("upload");
  const [progress, setProgress] = useState(0);

  if (isApi) {
    const errMsg = !slug
      ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
      : importsQ.error instanceof ApiError
        ? importsQ.error.toUserMessage(lang)
        : importsQ.isError
          ? t("Failed to load menu imports.", "تعذر تحميل جلسات استيراد القائمة.")
          : null;
    const sessions = importsQ.data?.items ?? [];
    return (
      <>
        <PageHeader title={t("Menu imports", "استيراد القائمة")} description={t("Live import sessions from CafeHub backend.", "جلسات الاستيراد المباشرة من خادم CafeHub.")} />
        <ApiStatusBanner isLoading={importsQ.isLoading} errorMessage={errMsg} onRetry={() => void importsQ.refetch()} />
        <div className="surface-card divide-y">
          {sessions.map((s) => (
            <div key={s.id} className="flex items-center justify-between px-4 py-3 text-sm">
              <span className="font-semibold">{s.id}</span>
              <span className="text-xs text-muted-foreground">{s.status}</span>
            </div>
          ))}
        </div>
      </>
    );
  }
  const [rows, setRows] = useState<Row[]>([]);
  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const pick = (f?: File) => {
    if (!f) return;
    if (!/^image\/|pdf$/.test(f.type)) { toast.error(t("Upload an image or PDF of your menu.", "ارفع صورة أو PDF للقائمة.")); return; }
    setFile({ name: f.name, url: f.type.startsWith("image/") ? URL.createObjectURL(f) : "" });
  };
  const scan = () => {
    setPhase("scanning"); setProgress(0);
    let p = 0;
    const iv = setInterval(() => {
      p += 9 + Math.random() * 12; setProgress(Math.min(100, p));
      if (p >= 100) {
        clearInterval(iv);
        setRows(DEMO.ocrSample.map((r) => ({ id: uid("ocr"), en: r.name.en, ar: r.name.ar, category: r.category, price: r.price, confidence: r.confidence })));
        setPhase("review");
      }
    }, 260);
  };
  const upd = (id: string, patch: Partial<Row>) => { setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r))); setErrors((e) => ({ ...e, [id]: false })); };
  const confirm = () => {
    const bad: Record<string, boolean> = {};
    rows.forEach((r) => { if (!r.en.trim() || !r.ar.trim() || !r.category.trim() || !(r.price > 0)) bad[r.id] = true; });
    setErrors(bad);
    if (Object.keys(bad).length) { toast.error(t("Some rows are incomplete.", "بعض الصفوف غير مكتملة.")); return; }
    if (!rows.length) return;
    const n = demo.applyOcrDraft(cafe.id, rows.map((r) => ({ name: { en: r.en, ar: r.ar }, category: r.category, price: r.price })));
    toast.success(t(`${n} items added as inactive drafts`, `تمت إضافة ${n} صنف كمسودات غير مفعلة`));
    nav({ to: "/owner/menu" });
  };

  return (
    <>
      <Link to="/owner/menu" className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4 flip-rtl" />{t("Back to menu", "العودة للقائمة")}</Link>
      <PageHeader title={t("Import menu from a photo", "استيراد القائمة من صورة")} description={t("We extract items into an editable draft. Nothing is published until you review and activate it.", "نستخرج الأصناف في مسودة قابلة للتعديل. لا يُنشر شيء حتى تراجعه وتفعّله.")} actions={<DemoTag label={t("OCR simulated", "OCR تجريبي")} />} />
      <ol className="mb-6 flex flex-wrap gap-2 text-sm">
        {[t("Upload", "رفع"), t("Extract", "استخراج"), t("Review & confirm", "مراجعة وتأكيد")].map((s, i) => {
          const idx = phase === "upload" ? 0 : phase === "scanning" ? 1 : 2;
          return <li key={i} className={cn("flex items-center gap-2 rounded-full px-3 py-1.5", i <= idx ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}><span className="num font-bold">{i + 1}</span>{s}</li>;
        })}
      </ol>
      {phase !== "review" ? (
        <div className="surface-card mx-auto max-w-2xl p-6">
          <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }} className={cn("flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-10 text-center transition-colors hover:border-secondary hover:bg-tint", phase === "scanning" && "pointer-events-none")}>
            {file?.url ? <img src={file.url} alt="" className="max-h-56 rounded-xl object-contain" /> : file ? <FileImage className="size-12 text-secondary" /> : <Upload className="size-10 text-secondary" />}
            <p className="font-semibold">{file ? file.name : t("Drop a menu photo or PDF here", "اسحب صورة أو PDF للقائمة هنا")}</p>
            <p className="text-xs text-muted-foreground">{t("JPG, PNG or PDF · any language", "JPG أو PNG أو PDF · أي لغة")}</p>
            <input type="file" accept="image/*,application/pdf" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
          </label>
          {phase === "scanning" ? (
            <div className="mt-6 space-y-2"><div className="flex items-center gap-2 text-sm font-semibold"><Loader2 className="size-4 animate-spin" />{t("Reading your menu…", "جارٍ قراءة القائمة…")}</div><Progress value={progress} /></div>
          ) : (
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button variant="ghost" onClick={() => { setFile({ name: "rawaq-menu-sample.jpg", url: "" }); }}>{t("Use sample menu", "استخدم قائمة تجريبية")}</Button>
              <Button disabled={!file} onClick={scan}><ScanText />{t("Extract items", "استخراج الأصناف")}</Button>
            </div>
          )}
        </div>
      ) : (
        <div className="surface-card p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><p className="font-bold">{t(`${rows.length} items extracted — review before saving`, `تم استخراج ${rows.length} صنف — راجعها قبل الحفظ`)}</p><Button size="sm" variant="ghost" onClick={() => setRows((r) => [...r, { id: uid("ocr"), en: "", ar: "", category: "", price: 0, confidence: 1 }])}><Plus />{t("Add row", "إضافة صف")}</Button></div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead><tr className="text-start text-xs text-muted-foreground"><th className="p-2 text-start">{t("Name (English)", "الاسم (إنجليزي)")}</th><th className="p-2 text-start">{t("Name (Arabic)", "الاسم (عربي)")}</th><th className="p-2 text-start">{t("Category", "التصنيف")}</th><th className="p-2 text-start">{t("Price", "السعر")}</th><th className="p-2 text-start">{t("Confidence", "الثقة")}</th><th /></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className={cn("row-in border-t", errors[r.id] && "bg-danger-soft")}>
                    <td className="p-2"><Input dir="ltr" className="h-9" value={r.en} onChange={(e) => upd(r.id, { en: e.target.value })} /></td>
                    <td className="p-2"><Input dir="rtl" className="h-9" value={r.ar} onChange={(e) => upd(r.id, { ar: e.target.value })} /></td>
                    <td className="p-2"><Input className="h-9" value={r.category} onChange={(e) => upd(r.id, { category: e.target.value })} /></td>
                    <td className="p-2"><Input type="number" className="h-9 w-24" value={r.price || ""} onChange={(e) => upd(r.id, { price: Number(e.target.value) })} /></td>
                    <td className="p-2"><span className={cn("num rounded-md px-2 py-0.5 text-xs font-semibold", r.confidence >= 0.85 ? "bg-success-soft text-success" : r.confidence >= 0.7 ? "bg-warning-soft text-warning" : "bg-danger-soft text-destructive")}>{pct(r.confidence * 100)}</span></td>
                    <td className="p-2"><Button size="icon-sm" variant="ghost" onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))} aria-label={t("Remove row", "حذف الصف")}><Trash2 /></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">{t("Low-confidence rows are highlighted. Imported items are saved as inactive drafts; activate them from the menu to publish.", "الصفوف منخفضة الثقة مميزة. تُحفظ الأصناف كمسودات غير مفعلة؛ فعّلها من القائمة للنشر.")}</p>
          <div className="mt-5 flex flex-wrap justify-end gap-2"><Button variant="outline" onClick={() => { setPhase("upload"); setRows([]); }}>{t("Start over", "البدء من جديد")}</Button><Button onClick={confirm} disabled={!rows.length}><CheckCircle2 />{t("Save as drafts", "حفظ كمسودات")}</Button></div>
        </div>
      )}
    </>
  );
}
