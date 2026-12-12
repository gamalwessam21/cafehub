import { useEffect, useState } from "react";
import { ImagePlus, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { Switch } from "@/shared/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Field } from "@/shared/components/ui/Field";
import { ConfirmDialog } from "@/shared/components/ui/ConfirmDialog";
import { useI18n } from "@/i18n";
import { demo } from "@/state/demo/store";
import { IMAGE_KEYS, productImage } from "@/state/demo/images";
import type { Category, Product, Branch } from "@/state/demo/types";
import { uid } from "@/state/demo/util";
import { cn } from "@/shared/utils/cn";

const empty = (cafeId: string, categoryId: string): Product => ({
  id: uid("p"), cafeId, categoryId, name: { en: "", ar: "" }, description: { en: "", ar: "" }, image: "", price: 0, prepMinutes: 5,
  station: "bar", active: true, availability: {}, variants: [], addOns: [], tags: [],
});

export function ProductEditor({ product, isNew, cafeId, categories, branches, open, onOpenChange }: {
  product: Product | null; isNew: boolean; cafeId: string; categories: Category[]; branches: Branch[]; open: boolean; onOpenChange: (o: boolean) => void;
}) {
  const { t, L, money, dir } = useI18n();
  const [p, setP] = useState<Product>(() => product ?? empty(cafeId, categories[0]?.id ?? ""));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [del, setDel] = useState(false);
  useEffect(() => { if (open) { setP(product ? structuredClone(product) : empty(cafeId, categories[0]?.id ?? "")); setErrors({}); } }, [open, product, cafeId, categories]);
  const set = <K extends keyof Product>(k: K, v: Product[K]) => { setP((x) => ({ ...x, [k]: v })); setErrors((e) => ({ ...e, [k]: "" })); };

  const save = () => {
    const e: Record<string, string> = {};
    if (!p.name.en.trim()) e.nameEn = t("English name is required.", "الاسم بالإنجليزية مطلوب.");
    if (!p.name.ar.trim()) e.nameAr = t("Arabic name is required.", "الاسم بالعربية مطلوب.");
    if (!(p.price > 0)) e.price = t("Price must be greater than zero.", "السعر يجب أن يكون أكبر من صفر.");
    if (!p.categoryId) e.categoryId = t("Choose a category.", "اختر التصنيف.");
    if (p.variants.some((v) => !v.name.en.trim() || !v.name.ar.trim())) e.variants = t("Every size needs English and Arabic names.", "كل حجم يحتاج اسمًا بالعربية والإنجليزية.");
    if (p.addOns.some((v) => !v.name.en.trim() || !v.name.ar.trim() || v.price < 0)) e.addOns = t("Every add-on needs names and a price ≥ 0.", "كل إضافة تحتاج أسماء وسعرًا ≥ 0.");
    setErrors(e);
    if (Object.keys(e).length) { toast.error(t("Please fix the highlighted fields.", "من فضلك صحح الحقول المحددة.")); return; }
    const before = product?.price;
    demo.upsert("products", p, isNew ? { en: "Created product", ar: "إضافة صنف" } : { en: "Updated product", ar: "تعديل صنف" });
    if (!isNew && before !== undefined && before !== p.price) demo.setProductPrice(p.id, p.price);
    toast.success(isNew ? t("Product created", "تمت إضافة الصنف") : t("Product saved — new orders use the updated details", "تم الحفظ — الطلبات الجديدة تستخدم البيانات المحدثة"));
    onOpenChange(false);
  };

  const onUpload = (f: File | undefined) => {
    if (!f) return;
    if (f.size > 1.5 * 1024 * 1024) { toast.error(t("Image must be under 1.5 MB.", "الصورة يجب أن تكون أقل من 1٫5 ميجا.")); return; }
    const r = new FileReader();
    r.onload = () => set("image", String(r.result));
    r.readAsDataURL(f);
  };

  const img = productImage(p.image);
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side={dir === "rtl" ? "left" : "right"} className="flex w-full flex-col gap-0 p-0 sm:max-w-2xl">
        <SheetHeader className="border-b px-6 py-4 text-start"><SheetTitle>{isNew ? t("New product", "صنف جديد") : t("Edit product", "تعديل الصنف")}</SheetTitle></SheetHeader>
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-[160px_minmax(0,1fr)]">
            <div>
              <div className="relative aspect-square overflow-hidden rounded-2xl border bg-muted">
                {img ? <img src={img} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-muted-foreground"><ImagePlus className="size-8" /></div>}
              </div>
              <label className="mt-2 block cursor-pointer text-center text-xs font-semibold text-secondary hover:underline">
                {t("Upload image", "رفع صورة")}
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => onUpload(e.target.files?.[0])} />
              </label>
              <div className="mt-2 grid grid-cols-4 gap-1">
                {IMAGE_KEYS.map((k) => <button key={k} type="button" onClick={() => set("image", k)} className={cn("aspect-square overflow-hidden rounded-md ring-2", p.image === k ? "ring-secondary" : "ring-transparent")}><img src={productImage(k)} alt={k} className="h-full w-full object-cover" /></button>)}
              </div>
            </div>
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t("Name (English)", "الاسم (إنجليزي)")} error={errors.nameEn} required><Input dir="ltr" value={p.name.en} onChange={(e) => set("name", { ...p.name, en: e.target.value })} aria-invalid={!!errors.nameEn} /></Field>
                <Field label={t("Name (Arabic)", "الاسم (عربي)")} error={errors.nameAr} required><Input dir="rtl" value={p.name.ar} onChange={(e) => set("name", { ...p.name, ar: e.target.value })} aria-invalid={!!errors.nameAr} /></Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t("Description (English)", "الوصف (إنجليزي)")}><Textarea dir="ltr" rows={2} value={p.description.en} onChange={(e) => set("description", { ...p.description, en: e.target.value })} /></Field>
                <Field label={t("Description (Arabic)", "الوصف (عربي)")}><Textarea dir="rtl" rows={2} value={p.description.ar} onChange={(e) => set("description", { ...p.description, ar: e.target.value })} /></Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label={t("Base price (EGP)", "السعر الأساسي (ج.م)")} error={errors.price} required><Input type="number" min={0} value={p.price || ""} onChange={(e) => set("price", Number(e.target.value))} aria-invalid={!!errors.price} /></Field>
                <Field label={t("Prep time (min)", "وقت التحضير (د)")}><Input type="number" min={1} value={p.prepMinutes} onChange={(e) => set("prepMinutes", Number(e.target.value))} /></Field>
                <Field label={t("Station", "المحطة")}><Select value={p.station} onValueChange={(v) => set("station", v as Product["station"])}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="bar">{t("Bar", "البار")}</SelectItem><SelectItem value="kitchen">{t("Kitchen", "المطبخ")}</SelectItem></SelectContent></Select></Field>
              </div>
              <Field label={t("Category", "التصنيف")} error={errors.categoryId} required>
                <Select value={p.categoryId} onValueChange={(v) => set("categoryId", v)}><SelectTrigger><SelectValue placeholder={t("Choose…", "اختر…")} /></SelectTrigger><SelectContent>{categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.parentId ? "— " : ""}{L(c.name)}</SelectItem>)}</SelectContent></Select>
              </Field>
            </div>
          </div>

          <OptionRows title={t("Sizes & variants", "الأحجام والأنواع")} hint={t("Price change vs base", "فرق السعر عن الأساسي")} error={errors.variants}
            rows={p.variants.map((v) => ({ id: v.id, en: v.name.en, ar: v.name.ar, n: v.priceDelta }))}
            onChange={(rows) => set("variants", rows.map((r) => ({ id: r.id, name: { en: r.en, ar: r.ar }, priceDelta: r.n })))} />
          <OptionRows title={t("Add-ons", "الإضافات")} hint={t("Add-on price", "سعر الإضافة")} error={errors.addOns}
            rows={p.addOns.map((v) => ({ id: v.id, en: v.name.en, ar: v.name.ar, n: v.price }))}
            onChange={(rows) => set("addOns", rows.map((r) => ({ id: r.id, name: { en: r.en, ar: r.ar }, price: r.n })))} />

          <div className="space-y-3">
            <p className="text-sm font-semibold">{t("Availability", "الإتاحة")}</p>
            <label className="flex items-center justify-between rounded-xl border p-3"><span className="text-sm">{t("Active on the menu", "مفعل في القائمة")}</span><Switch checked={p.active} onCheckedChange={(v) => set("active", v)} /></label>
            <div className="grid gap-2 sm:grid-cols-2">
              {branches.map((b) => (
                <label key={b.id} className="flex items-center justify-between rounded-xl border p-3"><span className="text-sm">{L(b.name)}</span><Switch checked={p.availability[b.id] !== false} onCheckedChange={(v) => set("availability", { ...p.availability, [b.id]: v })} /></label>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">{t("Guest preview", "معاينة الضيف")}</p>
            <div className="flex max-w-sm items-center gap-3 rounded-2xl border bg-card p-3 shadow-card">
              <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-muted">{img && <img src={img} alt="" className="h-full w-full object-cover" />}</div>
              <div className="min-w-0 flex-1"><p className="truncate font-bold">{L(p.name) || "—"}</p><p className="line-clamp-1 text-xs text-muted-foreground">{L(p.description)}</p><p className="num mt-1 font-bold text-secondary">{money(p.price || 0)}</p></div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 border-t px-6 py-4">
          {!isNew && <Button variant="ghost" className="text-destructive hover:bg-danger-soft hover:text-destructive" onClick={() => setDel(true)}><Trash2 />{t("Delete", "حذف")}</Button>}
          <div className="ms-auto flex gap-2"><Button variant="outline" onClick={() => onOpenChange(false)}>{t("Cancel", "إلغاء")}</Button><Button onClick={save}>{t("Save product", "حفظ الصنف")}</Button></div>
        </div>
        <ConfirmDialog open={del} onOpenChange={setDel} destructive title={t("Delete this product?", "حذف هذا الصنف؟")} description={t("It disappears from the guest menu. Past orders keep their snapshot.", "سيختفي من قائمة الضيف، وتحتفظ الطلبات السابقة ببياناتها.")} confirmLabel={t("Delete", "حذف")} onConfirm={() => { demo.remove("products", p.id, { en: "Deleted product", ar: "حذف صنف" }); toast(t("Product deleted", "تم حذف الصنف")); onOpenChange(false); }} />
      </SheetContent>
    </Sheet>
  );
}

function OptionRows({ title, hint, rows, onChange, error }: { title: string; hint: string; rows: { id: string; en: string; ar: string; n: number }[]; onChange: (r: { id: string; en: string; ar: string; n: number }[]) => void; error?: string }) {
  const { t } = useI18n();
  return (
    <div>
      <div className="mb-2 flex items-center justify-between"><p className="text-sm font-semibold">{title}</p><Button type="button" variant="ghost" size="sm" onClick={() => onChange([...rows, { id: uid("opt"), en: "", ar: "", n: 0 }])}><Plus />{t("Add", "إضافة")}</Button></div>
      {rows.length === 0 && <p className="rounded-xl border border-dashed p-3 text-xs text-muted-foreground">{t("None yet.", "لا يوجد.")}</p>}
      <ul className="space-y-2">
        {rows.map((r, i) => (
          <li key={r.id} className="row-in grid grid-cols-[1fr_1fr_90px_36px] gap-2">
            <Input dir="ltr" placeholder="English" value={r.en} onChange={(e) => onChange(rows.map((x, k) => (k === i ? { ...x, en: e.target.value } : x)))} className="h-9" />
            <Input dir="rtl" placeholder="عربي" value={r.ar} onChange={(e) => onChange(rows.map((x, k) => (k === i ? { ...x, ar: e.target.value } : x)))} className="h-9" />
            <Input type="number" aria-label={hint} value={r.n} onChange={(e) => onChange(rows.map((x, k) => (k === i ? { ...x, n: Number(e.target.value) } : x)))} className="h-9" />
            <Button type="button" variant="ghost" size="icon-sm" className="h-9 w-9" onClick={() => onChange(rows.filter((_, k) => k !== i))} aria-label={t("Remove", "حذف")}><Trash2 /></Button>
          </li>
        ))}
      </ul>
      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  );
}
