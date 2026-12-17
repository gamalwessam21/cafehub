import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Textarea } from "@/shared/components/ui/textarea";
import { useI18n } from "@/i18n";
import type { Product } from "@/state/demo/types";
import type { BasketLine } from "@/state/demo/store";
import { productImage } from "@/state/demo/images";
import { cn } from "@/shared/utils/cn";

export function lineUnitPrice(p: Product, variantId: string | null, addOnIds: string[]) {
  const v = p.variants.find((x) => x.id === variantId);
  return p.price + (v?.priceDelta ?? 0) + p.addOns.filter((a) => addOnIds.includes(a.id)).reduce((s, a) => s + a.price, 0);
}

/** Shared product customization (variants, add-ons, qty, note) for guests and captains. */
export function CustomizerBody({ product, onAdd, showImage = true }: { product: Product; onAdd: (l: Omit<BasketLine, "key">) => void; showImage?: boolean }) {
  const { t, L, money } = useI18n();
  const [variantId, setVariant] = useState<string | null>(product.variants[0]?.id ?? null);
  const [addOnIds, setAddOns] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const unit = lineUnitPrice(product, variantId, addOnIds);
  const img = productImage(product.image);
  return (
    <div className="flex flex-col">
      {showImage && img && <div className="relative -mx-4 -mt-2 mb-4 aspect-[16/10] overflow-hidden sm:mx-0 sm:rounded-2xl"><img src={img} alt={L(product.name)} decoding="async" onError={(e) => { e.currentTarget.style.display = "none"; }} className="h-full w-full object-cover" /></div>}
      <h2 className="text-xl font-bold">{L(product.name)}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{L(product.description)}</p>
      <p className="mt-1 text-xs text-muted-foreground">~{product.prepMinutes} {t("min", "د")}</p>
      {product.variants.length > 0 && (
        <fieldset className="mt-5">
          <legend className="mb-2 text-sm font-bold">{t("Size", "الحجم")}</legend>
          <div className="grid grid-cols-3 gap-2">
            {product.variants.map((v) => (
              <button key={v.id} type="button" onClick={() => setVariant(v.id)} aria-pressed={variantId === v.id} className={cn("press rounded-xl border p-2.5 text-center text-sm transition-colors", variantId === v.id ? "border-secondary bg-chip font-semibold" : "hover:bg-muted")}>
                {L(v.name)}<span className="num block text-[11px] text-muted-foreground">{v.priceDelta ? `${v.priceDelta > 0 ? "+" : ""}${money(v.priceDelta)}` : t("Base", "أساسي")}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {product.addOns.length > 0 && (
        <fieldset className="mt-5">
          <legend className="mb-2 text-sm font-bold">{t("Add-ons", "الإضافات")}</legend>
          <div className="flex flex-wrap gap-2">
            {product.addOns.map((a) => {
              const on = addOnIds.includes(a.id);
              return <button key={a.id} type="button" onClick={() => setAddOns(on ? addOnIds.filter((x) => x !== a.id) : [...addOnIds, a.id])} aria-pressed={on} className={cn("press rounded-full border px-3 py-1.5 text-sm transition-colors", on ? "border-secondary bg-chip font-semibold" : "hover:bg-muted")}>{L(a.name)} <span className="num text-xs text-muted-foreground">+{money(a.price)}</span></button>;
            })}
          </div>
        </fieldset>
      )}
      <label className="mt-5 block text-sm font-bold">{t("Note for the barista (optional)", "ملاحظة للباريستا (اختياري)")}
        <Textarea rows={2} maxLength={120} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t("e.g. less sugar", "مثال: سكر خفيف")} className="mt-2 font-normal" />
      </label>
      <div className="mt-5 flex items-center gap-3">
        <div className="inline-flex items-center rounded-full border bg-card">
          <button type="button" className="press grid size-11 place-items-center" onClick={() => setQty(Math.max(1, qty - 1))} aria-label={t("Decrease", "تقليل")}><Minus className="size-4" /></button>
          <span className="num w-8 text-center font-bold" aria-live="polite">{qty}</span>
          <button type="button" className="press grid size-11 place-items-center" onClick={() => setQty(Math.min(20, qty + 1))} aria-label={t("Increase", "زيادة")}><Plus className="size-4" /></button>
        </div>
        <Button size="lg" className="flex-1" onClick={() => onAdd({ productId: product.id, variantId, addOnIds, qty, note: note.trim() || undefined })}>
          {t("Add", "إضافة")} · <span className="num">{money(unit * qty)}</span>
        </Button>
      </div>
    </div>
  );
}
