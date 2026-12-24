import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { CheckCircle2, Minus, Plus, ShoppingBasket, Trash2, Wifi } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/layouts/PageHeader";
import { Field } from "@/shared/components/ui/Field";
import { SearchInput } from "@/shared/components/ui/SearchInput";
import { CustomizerBody, lineUnitPrice } from "@/components/menu/Customizer";
import { useStaffScope } from "../hooks/scope";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Dialog, DialogContent, DialogTitle } from "@/shared/components/ui/dialog";
import { useI18n } from "@/i18n";
import { demo, useDemo, type BasketLine } from "@/state/demo/store";
import { productImage } from "@/state/demo/images";
import type { Product } from "@/state/demo/types";
import { uid } from "@/state/demo/util";
import { cn } from "@/shared/utils/cn";

import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { hasTenantPermission, resolveRequiredBranchId, useSelectedBranchFilter } from "@/backend/tenant/branch-context";
import {
  useTenantBranchesQuery,
  useTenantMeQuery,
  useTenantProductsQuery,
  useTenantTablesQuery,
} from "@/backend/query/use-api-queries";
import { useCreateAssistedOrderMutation } from "@/backend/query/use-api-mutations";
import { getMenuProductsById } from "@/backend/modules/menu.service";
import { ApiError } from "@/backend/errors/api-error";

export function StaffNewOrderPage() {
  const isApi = resolveDomainSource("staff") === "api";
  if (isApi) return <ApiStaffNewOrder />;
  return <DemoStaffNewOrder />;
}

function ApiStaffNewOrder() {
  const { t, money, lang } = useI18n();
  const nav = useNavigate();
  const slug = getActiveTenantSlug();
  const [branchFilter] = useSelectedBranchFilter(slug);
  const meQ = useTenantMeQuery(slug, true);
  const meBranchId = meQ.data?.branchId ?? null;
  const canReadBranches = hasTenantPermission(meQ.data, "branches.read");
  const branchesQ = useTenantBranchesQuery(slug, !meBranchId && canReadBranches);
  const branches = useMemo(() => branchesQ.data?.items ?? [], [branchesQ.data?.items]);
  const apiBranchId = useMemo(
    () => meBranchId || resolveRequiredBranchId(branchFilter, branches) || null,
    [meBranchId, branchFilter, branches],
  );
  const tablesQ = useTenantTablesQuery(slug, apiBranchId, Boolean(apiBranchId));
  const productsQ = useTenantProductsQuery(slug, true);
  const assistedMut = useCreateAssistedOrderMutation(slug ?? "");

  const [tableId, setTableId] = useState("");
  const [guestName, setGuestName] = useState("");
  const [search, setSearch] = useState("");
  const [loadingProductId, setLoadingProductId] = useState<string | null>(null);
  const [cart, setCart] = useState<{ productId: string; sizeId: string; name: string; price: number; qty: number }[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const tables = tablesQ.data?.items ?? [];
  const products = useMemo(
    () =>
      (productsQ.data?.items ?? []).filter(
        (p) => !search || p.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [productsQ.data?.items, search],
  );
  const total = cart.reduce((s, item) => s + item.price * item.qty, 0);

  const errMsg = !slug
    ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
    : productsQ.error instanceof ApiError
      ? productsQ.error.toUserMessage(lang)
      : tablesQ.error instanceof ApiError
        ? tablesQ.error.toUserMessage(lang)
        : null;

  const submit = () => {
    const e: Record<string, string> = {};
    const trimmed = guestName.trim();
    if (!tableId) e.table = t("Choose the table.", "اختر الطاولة.");
    if (!trimmed) e.name = t("Enter the customer's display name.", "أدخل اسم العميل.");
    else if (/\d/.test(trimmed)) e.name = t("Display name must not contain numbers.", "الاسم يجب ألا يحتوي على أرقام.");
    if (cart.length === 0) e.basket = t("Add at least one item.", "أضف صنفًا واحدًا على الأقل.");
    setErrors(e);
    if (Object.keys(e).length || !slug) return;

    assistedMut.mutate(
      {
        tableId,
        serviceType: "DineIn",
        guestDisplayName: trimmed,
        expectedTotal: total,
        lines: cart.map((item) => ({
          productId: item.productId,
          sizeId: item.sizeId,
          addonIds: [],
          quantity: item.qty,
          expectedUnitPrice: item.price,
          expectedAddonPrices: [],
        })),
      },
      {
        onSuccess: (res) => {
          toast.success(
            t(`Order #${res.orderNumber ?? ""} sent`, `تم إرسال الطلب #${res.orderNumber ?? ""}`),
          );
          setCart([]);
          setGuestName("");
          nav({ to: "/staff" });
        },
        onError: (err) => {
          toast.error(
            err instanceof ApiError
              ? err.toUserMessage(lang)
              : t("Could not submit order.", "تعذر إرسال الطلب."),
          );
        },
      },
    );
  };

  return (
    <>
      <PageHeader
        title={t("Captain-assisted order", "طلب بمساعدة الكابتن")}
        description={t("Submit an assisted order directly to the live backend.", "إرسال طلب بمساعدة الكابتن مباشرة إلى الخادم.")}
      />
      <ApiStatusBanner
        isLoading={productsQ.isLoading || (Boolean(apiBranchId) && tablesQ.isLoading)}
        errorMessage={errMsg}
        onRetry={() => void Promise.all([productsQ.refetch(), apiBranchId ? tablesQ.refetch() : branchesQ.refetch()])}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section>
          <div className="mb-4">
            <SearchInput value={search} onChange={setSearch} placeholder={t("Search menu…", "ابحث في القائمة…")} className="sm:max-w-xs" />
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {products.map((p) => {
              const price = Number((p as { defaultSizePrice?: number | string | null; price?: number | string | null }).defaultSizePrice ?? (p as { price?: number | string | null }).price ?? 0);
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    disabled={loadingProductId === p.id}
                    onClick={async () => {
                      if (!slug) return;
                      const existing = cart.find((x) => x.productId === p.id);
                      if (existing) {
                        setCart((prev) =>
                          prev.map((x) => (x.productId === p.id ? { ...x, qty: Math.min(20, x.qty + 1) } : x)),
                        );
                        return;
                      }
                      setLoadingProductId(p.id);
                      try {
                        const detail = await getMenuProductsById(slug, p.id);
                        const defaultSize = detail.sizes?.find((s) => s.isDefault) ?? detail.sizes?.[0];
                        if (!defaultSize) {
                          toast.error(t("This product has no selectable size.", "هذا الصنف لا يحتوي على حجم متاح."));
                          return;
                        }
                        const unitPrice = Number(defaultSize.price);
                        setCart((prev) => [
                          ...prev,
                          {
                            productId: p.id,
                            sizeId: defaultSize.id,
                            name: `${p.name} (${defaultSize.name})`,
                            price: unitPrice,
                            qty: 1,
                          },
                        ]);
                      } catch (err) {
                        toast.error(
                          err instanceof ApiError
                            ? err.toUserMessage(lang)
                            : t("Could not load product size.", "تعذر تحميل حجم الصنف."),
                        );
                      } finally {
                        setLoadingProductId(null);
                      }
                    }}
                    className="hover-lift surface-card w-full p-3 text-start disabled:opacity-60"
                  >
                    <p className="line-clamp-1 text-sm font-semibold">{p.name}</p>
                    <p className="num text-sm font-bold text-secondary">{money(price)}</p>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
        <aside className="surface-card h-fit space-y-4 p-5 lg:sticky lg:top-20">
          <div className="flex items-center gap-2"><ShoppingBasket className="size-5 text-secondary" /><p className="font-bold">{t("Order", "الطلب")}</p></div>
          <Field label={t("Table", "الطاولة")} required error={errors.table}>
            <Select value={tableId} onValueChange={(v) => { setTableId(v); setErrors((x) => ({ ...x, table: "" })); }}>
              <SelectTrigger><SelectValue placeholder={t("Choose table…", "اختر الطاولة…")} /></SelectTrigger>
              <SelectContent>
                {tables.map((tb) => (
                  <SelectItem key={tb.id} value={tb.id}>
                    {t("Table", "طاولة")} {String((tb as { tableNumber?: number | string; number?: number | string }).tableNumber ?? (tb as { number?: number | string }).number ?? tb.id.slice(0, 6))}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label={t("Customer display name", "اسم العميل")} required error={errors.name}>
            <Input value={guestName} maxLength={64} onChange={(e) => { setGuestName(e.target.value); setErrors((x) => ({ ...x, name: "" })); }} placeholder={t("e.g. Ahmed", "مثال: أحمد")} />
          </Field>
          {cart.length === 0 ? (
            <p className={cn("rounded-xl border border-dashed p-4 text-center text-sm", errors.basket ? "border-destructive text-destructive" : "text-muted-foreground")}>
              {errors.basket || t("Tap products to add them.", "اضغط على الأصناف لإضافتها.")}
            </p>
          ) : (
            <ul className="divide-y rounded-xl border">
              {cart.map((item) => (
                <li key={item.productId} className="flex items-center gap-2 p-2.5 text-sm">
                  <span className="min-w-0 flex-1 truncate font-semibold">{item.name}</span>
                  <div className="flex items-center rounded-full border">
                    <button type="button" className="press grid size-8 place-items-center" onClick={() => setCart((c) => c.map((x) => (x.productId === item.productId ? { ...x, qty: x.qty - 1 } : x)).filter((x) => x.qty > 0))}>
                      {item.qty === 1 ? <Trash2 className="size-3.5" /> : <Minus className="size-3.5" />}
                    </button>
                    <span className="num w-5 text-center text-xs font-bold">{item.qty}</span>
                    <button type="button" className="press grid size-8 place-items-center" onClick={() => setCart((c) => c.map((x) => (x.productId === item.productId ? { ...x, qty: Math.min(20, x.qty + 1) } : x)))}>
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                  <span className="num w-16 text-end font-semibold">{money(item.price * item.qty)}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="flex items-center justify-between border-t pt-3 font-bold">
            <span>{t("Total", "الإجمالي")}</span>
            <span className="num">{money(total)}</span>
          </div>
          <Button className="w-full" disabled={assistedMut.isPending} onClick={submit}>
            <CheckCircle2 className="size-4" />
            {assistedMut.isPending ? t("Sending…", "جارٍ الإرسال…") : t("Submit order", "إرسال الطلب")}
          </Button>
        </aside>
      </div>
    </>
  );
}

function DemoStaffNewOrder() {
  const { t, L, money } = useI18n();
  const { data, branch, cafe } = useStaffScope();
  const nav = useNavigate();
  const tables = data.tables.filter((x) => x.branchId === branch.id && x.active).sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
  const cats = data.categories.filter((c) => c.cafeId === cafe.id).sort((a, b) => a.sort - b.sort);
  const [tableId, setTableId] = useState("");
  const [name, setName] = useState("");
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [lines, setLines] = useState<BasketLine[]>([]);
  const [wifi, setWifi] = useState<string | null>(null);
  const [pick, setPick] = useState<Product | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [idem, setIdem] = useState(() => uid("idem"));
  const products = useMemo(() => data.products.filter((p) => p.cafeId === cafe.id && p.active && (cat === "all" || p.categoryId === cat || cats.find((c) => c.id === p.categoryId)?.parentId === cat) && (!q || `${p.name.en} ${p.name.ar}`.toLowerCase().includes(q.toLowerCase()))), [data.products, cafe.id, cat, q, cats]);
  const pkgs = cafe.wifiPolicy === "paid" ? data.wifiPackages.filter((w) => w.cafeId === cafe.id && w.active) : [];
  const total = lines.reduce((s, l) => { const p = data.products.find((x) => x.id === l.productId); return s + (p ? lineUnitPrice(p, l.variantId, l.addOnIds) * l.qty : 0); }, 0) + (pkgs.find((w) => w.id === wifi)?.price ?? 0);

  const submit = () => {
    const e: Record<string, string> = {};
    if (!tableId) e.table = t("Choose the table.", "اختر الطاولة.");
    if (!name.trim()) e.name = t("Enter the customer's display name.", "أدخل اسم العميل.");
    if (!lines.length && !wifi) e.basket = t("Add at least one item.", "أضف صنفًا واحدًا على الأقل.");
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    const r = demo.submitOrder({ tableId, lines, wifi: wifi ? [wifi] : [], source: "captain", customerName: name, idempotencyKey: idem });
    setBusy(false);
    if (!r.ok) { toast.error(L(r.error)); return; }
    const o = orderNumberOf(r.orderId);
    toast.success(t(`Order${o ? ` #${o}` : ""} sent — waiting acceptance in the feed`, `تم إرسال الطلب${o ? ` #${o}` : ""} — بانتظار القبول`));
    setLines([]); setWifi(null); setName(""); setIdem(uid("idem"));
    nav({ to: "/staff" });
  };

  return (
    <>
      <PageHeader title={t("Captain-assisted order", "طلب بمساعدة الكابتن")} description={t("For guests who prefer not to scan. Goes through the same order and bill flow as QR orders.", "للضيوف الذين لا يفضلون المسح. يمر بنفس مسار الطلب والفاتورة.")} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section>
          <div className="mb-4 flex flex-col gap-2 sm:flex-row"><SearchInput value={q} onChange={setQ} placeholder={t("Search menu…", "ابحث في القائمة…")} className="sm:max-w-xs" /></div>
          <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
            {[{ id: "all", name: { en: "All", ar: "الكل" } }, ...cats.filter((c) => !c.parentId)].map((c) => <button key={c.id} onClick={() => setCat(c.id)} className={cn("press shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors", cat === c.id ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-chip")}>{L(c.name)}</button>)}
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {products.map((p) => {
              const off = p.availability[branch.id] === false;
              const img = productImage(p.image);
              return (
                <li key={p.id}>
                  <button disabled={off} onClick={() => setPick(p)} className={cn("hover-lift surface-card w-full overflow-hidden text-start", off && "cursor-not-allowed opacity-50")}>
                    <div className="aspect-[4/3] bg-muted">{img && <img src={img} alt={L(p.name)} loading="lazy" decoding="async" onError={(e) => { e.currentTarget.style.display = "none"; }} className="h-full w-full object-cover" />}</div>
                    <div className="p-3"><p className="line-clamp-1 text-sm font-semibold">{L(p.name)}</p><p className="num text-sm font-bold text-secondary">{off ? t("Unavailable", "غير متاح") : money(p.price)}</p></div>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
        <aside className="surface-card h-fit space-y-4 p-5 lg:sticky lg:top-20">
          <div className="flex items-center gap-2"><ShoppingBasket className="size-5 text-secondary" /><p className="font-bold">{t("Order", "الطلب")}</p></div>
          <Field label={t("Table", "الطاولة")} required error={errors.table}><Select value={tableId} onValueChange={(v) => { setTableId(v); setErrors((x) => ({ ...x, table: "" })); }}><SelectTrigger><SelectValue placeholder={t("Choose table…", "اختر الطاولة…")} /></SelectTrigger><SelectContent>{tables.map((x) => <SelectItem key={x.id} value={x.id}>{t("Table", "طاولة")} {x.label} · {L(x.area)}</SelectItem>)}</SelectContent></Select></Field>
          <Field label={t("Customer display name", "اسم العميل")} required error={errors.name} hint={t("Shown on the ticket and bill. No customer account is created.", "يظهر على التذكرة والفاتورة. لا يتم إنشاء حساب.")}><Input value={name} maxLength={40} onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: "" })); }} placeholder={t("e.g. Ahmed", "مثال: أحمد")} /></Field>
          {lines.length === 0 ? <p className={cn("rounded-xl border border-dashed p-4 text-center text-sm", errors.basket ? "border-destructive text-destructive" : "text-muted-foreground")}>{errors.basket || t("Tap products to add them.", "اضغط على الأصناف لإضافتها.")}</p> : (
            <ul className="divide-y rounded-xl border">
              {lines.map((l) => {
                const p = data.products.find((x) => x.id === l.productId)!;
                const v = p.variants.find((x) => x.id === l.variantId);
                return (
                  <li key={l.key} className="row-in flex items-center gap-2 p-2.5 text-sm">
                    <div className="min-w-0 flex-1"><p className="truncate font-semibold">{L(p.name)}</p><p className="truncate text-[11px] text-muted-foreground">{[v && L(v.name), ...p.addOns.filter((a) => l.addOnIds.includes(a.id)).map((a) => L(a.name)), l.note].filter(Boolean).join(" · ")}</p></div>
                    <div className="flex items-center rounded-full border"><button className="press grid size-8 place-items-center" onClick={() => setLines(lines.map((x) => (x.key === l.key ? { ...x, qty: x.qty - 1 } : x)).filter((x) => x.qty > 0))} aria-label={t("Decrease", "تقليل")}>{l.qty === 1 ? <Trash2 className="size-3.5" /> : <Minus className="size-3.5" />}</button><span className="num w-5 text-center text-xs font-bold">{l.qty}</span><button className="press grid size-8 place-items-center" onClick={() => setLines(lines.map((x) => (x.key === l.key ? { ...x, qty: Math.min(20, x.qty + 1) } : x)))} aria-label={t("Increase", "زيادة")}><Plus className="size-3.5" /></button></div>
                    <span className="num w-16 text-end font-semibold">{money(lineUnitPrice(p, l.variantId, l.addOnIds) * l.qty)}</span>
                  </li>
                );
              })}
            </ul>
          )}
          {pkgs.length > 0 && (
            <div><p className="mb-2 flex items-center gap-1.5 text-sm font-semibold"><Wifi className="size-4" />{t("WiFi package", "باقة واي فاي")}</p>
              <div className="flex flex-wrap gap-2">{pkgs.map((w) => <button key={w.id} onClick={() => setWifi(wifi === w.id ? null : w.id)} aria-pressed={wifi === w.id} className={cn("press rounded-full border px-3 py-1.5 text-xs", wifi === w.id ? "border-secondary bg-chip font-semibold" : "")}>{L(w.name)} · <span className="num">{money(w.price)}</span></button>)}</div>
            </div>
          )}
          <div className="flex items-center justify-between border-t pt-4"><span className="text-muted-foreground">{t("Total", "الإجمالي")}</span><span className="num text-xl font-bold">{money(total)}</span></div>
          <Button size="lg" className="w-full" disabled={busy} onClick={submit}><CheckCircle2 />{t("Submit order", "إرسال الطلب")}</Button>
        </aside>
      </div>
      <Dialog open={!!pick} onOpenChange={(o) => !o && setPick(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto rounded-2xl sm:max-w-md">
          <DialogTitle className="sr-only">{pick ? L(pick.name) : ""}</DialogTitle>
          {pick && <CustomizerBody key={pick.id} product={pick} showImage={false} onAdd={(l) => { setLines((ls) => [...ls, { ...l, key: uid("bl") }]); setErrors((x) => ({ ...x, basket: "" })); setPick(null); toast.success(t("Added", "تمت الإضافة")); }} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

function orderNumberOf(orderId: string) {
  return useDemo.getState().data.orders.find((o) => o.id === orderId)?.number;
}
