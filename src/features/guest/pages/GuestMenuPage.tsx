import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, Link } from "@tanstack/react-router";
import { ClipboardList, Copy, Minus, Plus, Search, ShoppingBag, Sparkles, Trash2, Wifi, X } from "lucide-react";
import { toast } from "sonner";
import { GuestFrame } from "@/features/guest/components/GuestFrame";
import { CustomizerBody, lineUnitPrice } from "@/components/menu/Customizer";
import { QrCode } from "@/shared/components/ui/QrCard";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet";
import { useI18n } from "@/i18n";
import { useData, useSession } from "@/state/demo/hooks";
import { demo, useDemo } from "@/state/demo/store";
import { DEMO } from "@/state/demo/config";
import { productImage } from "@/state/demo/images";
import type { Product } from "@/state/demo/types";
import { uid } from "@/state/demo/util";
import { cn } from "@/shared/utils/cn";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug, isValidTenantSlug } from "@/backend/tenant/tenant-context";
import { useGuestQrContextQuery, useGuestQrMenuQuery, useGuestCreateOrderMutation } from "@/backend/query/use-api-queries";
import { adaptApiGuestProduct } from "@/backend/adapters/domain-adapters";
import { ApiError, firstFieldError } from "@/backend/errors/api-error";
import { Field } from "@/shared/components/ui/Field";

export function GuestMenuPage({ tableId, cafeSlug }: { tableId: string; cafeSlug?: string }) {
  const isApi = resolveDomainSource("guest") === "api";
  if (isApi) return <ApiGuestMenu tableId={tableId} cafeSlug={cafeSlug} />;
  return <DemoGuestMenu tableId={tableId} />;
}

function ApiGuestMenu({ tableId, cafeSlug }: { tableId: string; cafeSlug?: string }) {
  const { t, money, lang } = useI18n();
  const nav = useNavigate();
  const routeSlug = cafeSlug && isValidTenantSlug(cafeSlug) ? cafeSlug.trim().toLowerCase() : null;
  const slug = routeSlug ?? getActiveTenantSlug();
  const ctxQ = useGuestQrContextQuery(slug, tableId, Boolean(slug));
  const menuQ = useGuestQrMenuQuery(slug, tableId, Boolean(slug) && ctxQ.isSuccess);
  const createOrderMut = useGuestCreateOrderMutation(slug ?? "");
  const [apiCart, setApiCart] = useState<Record<string, { qty: number; sizeId: string; price: number }>>({});
  const [guestName, setGuestName] = useState("");
  const [nameError, setNameError] = useState<string | undefined>(undefined);

  const anyErr = ctxQ.error ?? menuQ.error;
  const errMsg = !slug
    ? t(
        "Café link is missing its identifier (?cafe=slug). Please scan the table QR code again.",
        "رابط المقهى لا يحتوي على معرف المقهى (?cafe=slug). يرجى مسح كود الطاولة مجددًا.",
      )
    : anyErr instanceof ApiError
      ? anyErr.toUserMessage(lang)
      : anyErr
        ? t("Failed to load menu.", "تعذر تحميل القائمة.")
        : null;
  const apiProducts = (menuQ.data?.items ?? []).map(adaptApiGuestProduct);
  const cartEntries = apiProducts
    .map((p) => {
      const entry = apiCart[p.id];
      return entry && entry.qty > 0 ? { product: p, ...entry } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  const cartTotal = cartEntries.reduce((sum, e) => sum + e.price * e.qty, 0);
  const cartCount = cartEntries.reduce((sum, e) => sum + e.qty, 0);

  const submitGuestOrder = () => {
    const trimmed = guestName.trim();
    if (!trimmed) {
      setNameError(t("Enter your name before ordering.", "أدخل اسمك قبل إرسال الطلب."));
      return;
    }
    if (trimmed.length > 64) {
      setNameError(t("Name must be 64 characters or fewer.", "الاسم يجب ألا يتجاوز 64 حرفًا."));
      return;
    }
    if (/\d/.test(trimmed)) {
      setNameError(t("Name must not contain numbers.", "الاسم يجب ألا يحتوي على أرقام."));
      return;
    }
    setNameError(undefined);
    const lines = cartEntries
      .filter((e) => Boolean(e.sizeId))
      .map((e) => ({
        productId: e.product.id,
        sizeId: e.sizeId,
        addonIds: [],
        quantity: e.qty,
        expectedUnitPrice: e.price,
        expectedAddonPrices: [],
      }));
    if (lines.length === 0) {
      toast.error(t("Select at least one valid product.", "اختر صنفًا واحدًا صالحًا على الأقل."));
      return;
    }
    createOrderMut.mutate(
      {
        code: tableId,
        serviceType: "DineIn",
        guestDisplayName: trimmed,
        expectedTotal: cartTotal,
        lines,
      },
      {
        onSuccess: (res) => {
          setApiCart({});
          toast.success(t("Order submitted", "تم إرسال الطلب"));
          nav({
            to: "/t/$tableId/order/$orderId",
            params: { tableId, orderId: res.publicReference },
            search: routeSlug ? { cafe: routeSlug } : {},
          });
        },
        onError: (err) => {
          const fieldMsg = firstFieldError(err, "guestDisplayName", "GuestDisplayName");
          if (fieldMsg) setNameError(fieldMsg);
          toast.error(err instanceof ApiError ? err.toUserMessage(lang) : t("Order failed.", "فشل إرسال الطلب."));
        },
      },
    );
  };

  return (
    <div className="mx-auto min-h-screen max-w-xl bg-background px-4 pb-44 pt-6">
      <h1 className="text-2xl font-bold">{ctxQ.data?.cafeName ?? t("Table menu", "قائمة الطاولة")}</h1>
      <div className="mt-4">
        <ApiStatusBanner
          isLoading={Boolean(slug) && (ctxQ.isLoading || menuQ.isLoading)}
          errorMessage={errMsg}
          onRetry={() => {
            if (!slug) return;
            void ctxQ.refetch();
            if (ctxQ.isSuccess) void menuQ.refetch();
          }}
        />
      </div>
      <ul className="mt-4 divide-y">
        {apiProducts.map((p) => {
          const defaultSize = p.sizes.find((s) => s.isDefault) ?? p.sizes[0];
          const current = apiCart[p.id];
          const selectedSize = p.sizes.find((s) => s.id === current?.sizeId) ?? defaultSize;
          const unitPrice = selectedSize ? selectedSize.price : p.price;
          const qty = current?.qty ?? 0;
          return (
            <li key={p.id} className="space-y-2 py-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{p.name}</p>
                  {p.description && <p className="text-xs text-muted-foreground">{p.description}</p>}
                  <span className="num font-bold text-secondary">{money(unitPrice)}</span>
                </div>
                <div className="flex items-center gap-1 rounded-full border px-1">
                  {qty > 0 && (
                    <>
                      <button
                        type="button"
                        className="grid size-8 place-items-center"
                        onClick={() =>
                          setApiCart((c) => {
                            const nextQty = Math.max(0, (c[p.id]?.qty ?? 0) - 1);
                            if (nextQty === 0) {
                              const { [p.id]: _drop, ...rest } = c;
                              return rest;
                            }
                            return { ...c, [p.id]: { ...c[p.id], qty: nextQty } };
                          })
                        }
                        aria-label={t("Decrease", "تقليل")}
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="num w-5 text-center font-bold">{qty}</span>
                    </>
                  )}
                  <button
                    type="button"
                    disabled={!selectedSize?.id}
                    className="grid size-8 place-items-center disabled:opacity-40"
                    onClick={() => {
                      if (!selectedSize?.id) return;
                      setApiCart((c) => ({
                        ...c,
                        [p.id]: {
                          qty: (c[p.id]?.qty ?? 0) + 1,
                          sizeId: selectedSize.id,
                          price: selectedSize.price,
                        },
                      }));
                    }}
                    aria-label={t("Increase", "زيادة")}
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
              </div>
              {p.sizes.length > 1 && (
                <div className="flex flex-wrap gap-1.5">
                  {p.sizes.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        setApiCart((c) => ({
                          ...c,
                          [p.id]: { qty: c[p.id]?.qty ?? 1, sizeId: s.id, price: s.price },
                        }))
                      }
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-xs font-medium",
                        selectedSize?.id === s.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-muted-foreground",
                      )}
                    >
                      {s.name} · {money(s.price)}
                    </button>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {slug && cartCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-xl space-y-2 border-t border-border bg-background/95 p-4 backdrop-blur">
          <Field
            label={t("Your name", "اسمك")}
            required
            error={nameError}
            hint={t("Shown on the order ticket (letters only, max 64).", "يظهر على تذكرة الطلب (حروف بدون أرقام، بحد أقصى 64).")}
          >
            <Input
              value={guestName}
              maxLength={64}
              placeholder={t("e.g. Omar", "مثال: عمر")}
              onChange={(e) => {
                setGuestName(e.target.value);
                if (nameError) setNameError(undefined);
              }}
              aria-invalid={Boolean(nameError)}
            />
          </Field>
          <Button
            size="xl"
            className="w-full shadow-pop"
            disabled={createOrderMut.isPending}
            onClick={submitGuestOrder}
          >
            {createOrderMut.isPending ? t("Sending…", "جارٍ الإرسال…") : `${t("Send order", "أرسل الطلب")} (${cartCount}) · ${money(cartTotal)}`}
          </Button>
        </div>
      )}
    </div>
  );
}

function DemoGuestMenu({ tableId }: { tableId: string }) {
  const { t, L, money, relative } = useI18n();
  const nav = useNavigate();
  const data = useData();
  const session = useSession();
  const table = data.tables.find((x) => x.id === tableId)!;
  const branch = data.branches.find((b) => b.id === table.branchId)!;
  const cafe = data.cafes.find((c) => c.id === branch.cafeId)!;
  const basket = useDemo((s) => s.baskets[tableId]) ?? { lines: [], wifi: [] };
  const cats = useMemo(() => data.categories.filter((c) => c.cafeId === cafe.id && !c.parentId).sort((a, b) => a.sort - b.sort), [data.categories, cafe.id]);
  const all = useMemo(() => data.products.filter((p) => p.cafeId === cafe.id && p.active), [data.products, cafe.id]);
  const topCat = (p: Product) => { const c = data.categories.find((x) => x.id === p.categoryId); return c?.parentId ?? c?.id; };
  const [q, setQ] = useState("");
  const [intent, setIntent] = useState<string | null>(null);
  const [activeCat, setActiveCat] = useState(cats[0]?.id ?? "");
  const [pick, setPick] = useState<Product | null>(null);
  const [basketOpen, setBasketOpen] = useState(false);
  const [wifiOpen, setWifiOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const idemRef = useRef(uid("idem"));
  const pkgs = cafe.wifiPolicy === "paid" ? data.wifiPackages.filter((w) => w.cafeId === cafe.id && w.active) : [];
  const myOrders = data.orders.filter((o) => o.tableId === tableId && o.deviceId === session.deviceId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const activeOrders = myOrders.filter((o) => o.status !== "served" && o.status !== "rejected");

  const prompt = DEMO.discoveryPrompts.find((p) => p.id === intent);
  const filtered = all.filter((p) => (!q || `${p.name.en} ${p.name.ar} ${p.description.en} ${p.description.ar}`.toLowerCase().includes(q.toLowerCase())) && (!prompt || p.tags.some((tg) => (prompt.tags as readonly string[]).includes(tg))));
  const avail = (p: Product) => p.availability[branch.id] !== false;
  const lines = basket.lines.map((l) => ({ l, p: data.products.find((x) => x.id === l.productId) })).filter((x): x is { l: typeof x.l; p: Product } => !!x.p);
  const count = lines.reduce((s, x) => s + x.l.qty, 0) + basket.wifi.length;
  const total = lines.reduce((s, x) => s + lineUnitPrice(x.p, x.l.variantId, x.l.addOnIds) * x.l.qty, 0) + basket.wifi.reduce((s, w) => s + (pkgs.find((p) => p.id === w)?.price ?? 0), 0);
  const unavailableInBasket = lines.filter((x) => !x.p.active || !avail(x.p));

  // highlight category in view
  useEffect(() => {
    if (q || intent) return;
    const obs = new IntersectionObserver((es) => { const v = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (v) setActiveCat(v.target.id.replace("cat-", "")); }, { rootMargin: "-120px 0px -60% 0px" });
    cats.forEach((c) => { const el = document.getElementById(`cat-${c.id}`); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [cats, q, intent]);

  const add = (l: Parameters<typeof demo.basketAdd>[1]) => { demo.basketAdd(tableId, l); setBump((b) => b + 1); setPick(null); toast.success(t("Added to your order", "تمت الإضافة لطلبك"), { duration: 1500 }); };
  const submit = () => {
    if (submitting) return;
    setSubmitting(true); setError("");
    setTimeout(() => {
      const r = demo.submitOrder({ tableId, lines: basket.lines, wifi: basket.wifi, source: "qr", idempotencyKey: idemRef.current });
      setSubmitting(false);
      if (!r.ok) { setError(L(r.error)); return; }
      demo.basketClear(tableId);
      idemRef.current = uid("idem");
      setBasketOpen(false);
      nav({ to: "/t/$tableId/order/$orderId", params: { tableId, orderId: r.orderId } });
    }, 700);
  };

  const ProductRow = ({ p }: { p: Product }) => {
    const img = productImage(p.image);
    const ok = avail(p);
    return (
      <li>
        <button disabled={!ok} onClick={() => setPick(p)} className={cn("press flex w-full items-center gap-3 rounded-2xl p-2 text-start transition-colors hover:bg-tint", !ok && "opacity-55")}>
          <div className="min-w-0 flex-1">
            <p className="font-bold leading-snug">{L(p.name)}</p>
            <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{L(p.description)}</p>
            <div className="mt-1.5 flex items-center gap-2"><span className="num font-bold text-secondary">{money(p.price)}</span>{p.tags.includes("popular") && <span className="rounded-full bg-chip px-2 py-0.5 text-[10px] font-bold text-primary">{t("Popular", "الأكثر طلبًا")}</span>}{!ok && <span className="text-[11px] font-semibold text-destructive">{t("Unavailable now", "غير متاح الآن")}</span>}</div>
          </div>
          <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-muted">
            {img && <img src={img} alt={L(p.name)} loading="lazy" decoding="async" onError={(e) => { e.currentTarget.style.display = "none"; }} className="h-full w-full object-cover" />}
            {ok && <span className="absolute bottom-1.5 end-1.5 grid size-8 place-items-center rounded-full bg-card text-primary shadow-card"><Plus className="size-4" /></span>}
          </div>
        </button>
      </li>
    );
  };

  return (
    <GuestFrame cafe={cafe} table={table} right={myOrders.length > 0 ? <button onClick={() => setOrdersOpen(true)} className="press relative grid size-10 place-items-center rounded-xl hover:bg-accent" aria-label={t("My orders", "طلباتي")}><ClipboardList className="size-5" />{activeOrders.length > 0 && <span className="num absolute -top-0.5 end-0 grid size-4 place-items-center rounded-full bg-secondary text-[10px] font-bold text-secondary-foreground">{activeOrders.length}</span>}</button> : undefined}>
      <div className="page-enter pb-32">
        <section className="relative overflow-hidden bg-espresso-gradient px-5 pb-6 pt-5 text-on-dark">
          <p className="font-script text-2xl text-sand">{t("Welcome", "أهلًا بك")}</p>
          <h1 className="text-2xl font-bold">{L(cafe.tagline)}</h1>
          <p className="mt-1 text-sm opacity-75">{L(branch.name)} · {t("Order from your table, pay your way.", "اطلب من طاولتك وادفع بطريقتك.")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => (cafe.wifiPolicy === "free" ? setWifiOpen(true) : setBasketOpen(true))} className="press inline-flex items-center gap-1.5 rounded-full bg-on-dark/10 px-3 py-1.5 text-xs font-semibold"><Wifi className="size-3.5" />{cafe.wifiPolicy === "free" ? t("Free WiFi", "واي فاي مجاني") : t(`WiFi from ${money(Math.min(...pkgs.map((p) => p.price)))}`, `واي فاي من ${money(Math.min(...pkgs.map((p) => p.price)))}`)}</button>
            {activeOrders[0] && <Link to="/t/$tableId/order/$orderId" params={{ tableId, orderId: activeOrders[0].id }} className="press inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1.5 text-xs font-bold text-primary"><ClipboardList className="size-3.5" />{t(`Track order #${activeOrders[0].number}`, `تتبع الطلب #${activeOrders[0].number}`)}</Link>}
          </div>
        </section>

        <div className="sticky top-[65px] z-20 space-y-3 border-b bg-background/95 px-4 pb-3 pt-3 backdrop-blur">
          <div className="relative"><Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search the menu", "ابحث في القائمة")} className="h-11 rounded-full ps-9" aria-label={t("Search the menu", "ابحث في القائمة")} />{q && <button onClick={() => setQ("")} className="absolute end-3 top-1/2 -translate-y-1/2" aria-label={t("Clear", "مسح")}><X className="size-4" /></button>}</div>
          {!q && !intent && (
            <nav className="-mx-4 flex gap-2 overflow-x-auto px-4" aria-label={t("Categories", "التصنيفات")}>
              {cats.map((c) => <a key={c.id} href={`#cat-${c.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(`cat-${c.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); setActiveCat(c.id); }} className={cn("shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors", activeCat === c.id ? "bg-primary text-primary-foreground" : "bg-muted")}>{L(c.name)}</a>)}
            </nav>
          )}
        </div>

        <section className="px-4 pt-4" aria-label={t("Smart suggestions", "اقتراحات ذكية")}>
          <div className="mb-2 flex items-center gap-2"><Sparkles className="size-4 text-secondary" /><p className="text-sm font-bold">{t("What are you in the mood for?", "مزاجك إيه النهارده؟")}</p><DemoTag label={t("AI demo", "ذكاء تجريبي")} /></div>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {DEMO.discoveryPrompts.map((p) => <button key={p.id} onClick={() => setIntent(intent === p.id ? null : p.id)} aria-pressed={intent === p.id} className={cn("press shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors", intent === p.id ? "border-secondary bg-chip font-semibold" : "bg-card")}>{L(p.label)}</button>)}
          </div>
        </section>

        <div className="px-3 pt-4">
          {q || intent ? (
            <>
              <p className="px-2 pb-2 text-sm text-muted-foreground">{prompt ? t(`Suggestions for "${prompt.label.en}" based on this menu`, `اقتراحات "${prompt.label.ar}" من هذه القائمة`) : t(`${filtered.length} results`, `${filtered.length} نتيجة`)}</p>
              {filtered.length ? <ul className="space-y-1">{filtered.map((p) => <ProductRow key={p.id} p={p} />)}</ul> : <p className="px-2 py-10 text-center text-sm text-muted-foreground">{t("Nothing matches — try another word.", "لا توجد نتائج — جرب كلمة أخرى.")}</p>}
            </>
          ) : cats.map((c) => {
            const ps = all.filter((p) => topCat(p) === c.id);
            if (!ps.length) return null;
            return (
              <section key={c.id} id={`cat-${c.id}`} className="scroll-mt-40 pb-4">
                <h2 className="px-2 pb-1 pt-3 text-lg font-bold">{L(c.name)}</h2>
                <ul className="space-y-1">{ps.map((p) => <ProductRow key={p.id} p={p} />)}</ul>
              </section>
            );
          })}
          <p className="px-2 pb-4 pt-6 text-center text-xs text-muted-foreground">{t("Prices in EGP. Ask our staff about allergens.", "الأسعار بالجنيه المصري. اسأل فريقنا عن مسببات الحساسية.")}</p>
        </div>
      </div>

      {count > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-xl p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button onClick={() => setBasketOpen(true)} className="press row-in flex w-full items-center gap-3 rounded-2xl bg-primary px-5 py-4 text-primary-foreground shadow-pop">
            <span key={bump} className="bump num grid size-8 place-items-center rounded-full bg-sand text-sm font-bold text-primary">{count}</span>
            <span className="flex-1 text-start font-bold">{t("View order", "عرض الطلب")}</span>
            <span className="num font-bold">{money(total)}</span>
          </button>
        </div>
      )}

      <Sheet open={!!pick} onOpenChange={(o) => !o && setPick(null)}>
        <SheetContent side="bottom" className="mx-auto max-h-[92vh] max-w-xl overflow-y-auto rounded-t-3xl px-4 pb-6 pt-8">
          <SheetTitle className="sr-only">{pick ? L(pick.name) : ""}</SheetTitle>
          {pick && <CustomizerBody key={pick.id} product={pick} onAdd={add} />}
        </SheetContent>
      </Sheet>

      <Sheet open={basketOpen} onOpenChange={setBasketOpen}>
        <SheetContent side="bottom" className="mx-auto flex max-h-[92vh] max-w-xl flex-col gap-0 rounded-t-3xl p-0">
          <SheetHeader className="border-b px-5 py-4 text-start"><SheetTitle>{t("Your order", "طلبك")}</SheetTitle><SheetDescription>{t("Table", "طاولة")} {table.label} · {L(branch.name)}</SheetDescription></SheetHeader>
          <div className="flex-1 overflow-y-auto px-5 py-4">
            {lines.length === 0 && basket.wifi.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">{t("Your order is empty.", "طلبك فارغ.")}</p> : (
              <ul className="divide-y">
                {lines.map(({ l, p }) => {
                  const v = p.variants.find((x) => x.id === l.variantId);
                  const bad = !p.active || !avail(p);
                  return (
                    <li key={l.key} className={cn("row-in flex items-center gap-3 py-3", bad && "opacity-60")}>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{L(p.name)}</p>
                        <p className="text-xs text-muted-foreground">{[v && L(v.name), ...p.addOns.filter((a) => l.addOnIds.includes(a.id)).map((a) => L(a.name))].filter(Boolean).join(" · ")}</p>
                        {l.note && <p className="text-xs italic text-muted-foreground">“{l.note}”</p>}
                        {bad && <p className="text-xs font-semibold text-destructive">{t("No longer available — please remove", "لم يعد متاحًا — من فضلك احذفه")}</p>}
                      </div>
                      <div className="flex items-center rounded-full border"><button className="press grid size-9 place-items-center" onClick={() => demo.basketQty(tableId, l.key, l.qty - 1)} aria-label={t("Decrease", "تقليل")}>{l.qty === 1 ? <Trash2 className="size-4" /> : <Minus className="size-4" />}</button><span className="num w-6 text-center text-sm font-bold">{l.qty}</span><button className="press grid size-9 place-items-center" onClick={() => demo.basketQty(tableId, l.key, Math.min(20, l.qty + 1))} aria-label={t("Increase", "زيادة")}><Plus className="size-4" /></button></div>
                      <span className="num w-20 text-end font-bold">{money(lineUnitPrice(p, l.variantId, l.addOnIds) * l.qty)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
            {pkgs.length > 0 && (
              <div className="mt-4 rounded-2xl bg-tint p-4">
                <p className="flex items-center gap-2 text-sm font-bold"><Wifi className="size-4 text-secondary" />{t("Add WiFi access", "أضف دخول الواي فاي")}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{t("Your unique token appears on your receipt once the bill is fully paid.", "يظهر كودك الفريد على الإيصال بعد سداد الفاتورة بالكامل.")}</p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {pkgs.map((w) => { const on = basket.wifi.includes(w.id); return <button key={w.id} onClick={() => demo.basketWifi(tableId, on ? null : w.id)} aria-pressed={on} className={cn("press rounded-xl border bg-card p-2.5 text-center text-xs transition-colors", on && "border-secondary bg-chip font-bold")}>{L(w.name)}<span className="num mt-0.5 block font-bold">{money(w.price)}</span></button>; })}
                </div>
              </div>
            )}
            <p className="mt-4 text-xs text-muted-foreground">{t("Once submitted, orders can't be edited or cancelled from your phone. Want more later? Just place another order.", "بعد الإرسال لا يمكن تعديل الطلب أو إلغاؤه من هاتفك. تريد المزيد لاحقًا؟ أرسل طلبًا جديدًا.")}</p>
            {error && <p role="alert" className="row-in mt-3 rounded-xl bg-danger-soft p-3 text-sm text-destructive">{error}</p>}
          </div>
          <div className="border-t px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="mb-3 flex items-center justify-between"><span className="text-muted-foreground">{t("Total", "الإجمالي")}</span><span className="num text-xl font-bold">{money(total)}</span></div>
            <Button size="xl" className="w-full" disabled={submitting || count === 0 || unavailableInBasket.length > 0} onClick={submit}>{submitting ? t("Sending…", "جارٍ الإرسال…") : t("Send order to the café", "أرسل الطلب للمقهى")}</Button>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={wifiOpen} onOpenChange={setWifiOpen}>
        <SheetContent side="bottom" className="mx-auto max-w-xl rounded-t-3xl px-5 pb-8 pt-8 text-center">
          <SheetTitle>{t("Free WiFi", "واي فاي مجاني")}</SheetTitle>
          <div className="mt-4 flex justify-center"><QrCode value={`WIFI:T:WPA;S:${cafe.freeWifi.ssid};P:${cafe.freeWifi.password};;`} size={170} /></div>
          <p className="mt-4 text-sm text-muted-foreground">{t("Scan with your camera, or join manually:", "امسح بالكاميرا أو اتصل يدويًا:")}</p>
          <div className="mx-auto mt-3 max-w-xs space-y-2 text-start text-sm">
            <div className="flex justify-between rounded-xl bg-muted p-3"><span>{t("Network", "الشبكة")}</span><b dir="ltr">{cafe.freeWifi.ssid}</b></div>
            <button onClick={() => { navigator.clipboard?.writeText(cafe.freeWifi.password); toast.success(t("Password copied", "تم نسخ كلمة المرور")); }} className="press flex w-full items-center justify-between rounded-xl bg-muted p-3"><span>{t("Password", "كلمة المرور")}</span><b className="flex items-center gap-2" dir="ltr">{cafe.freeWifi.password}<Copy className="size-3.5" /></b></button>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={ordersOpen} onOpenChange={setOrdersOpen}>
        <SheetContent side="bottom" className="mx-auto max-h-[80vh] max-w-xl overflow-y-auto rounded-t-3xl px-5 pb-8 pt-6">
          <SheetHeader className="px-0 text-start"><SheetTitle>{t("My orders at this table", "طلباتي على هذه الطاولة")}</SheetTitle></SheetHeader>
          <ul className="mt-3 space-y-2">{myOrders.map((o) => <li key={o.id}><Link to="/t/$tableId/order/$orderId" params={{ tableId, orderId: o.id }} className="press flex items-center gap-3 rounded-2xl border p-3"><ShoppingBag className="size-5 text-secondary" /><div className="flex-1"><p className="font-semibold">#{o.number} · <span className="num">{money(o.total)}</span></p><p className="text-xs text-muted-foreground">{relative(o.createdAt)}</p></div><StatusBadge status={o.status} /></Link></li>)}</ul>
        </SheetContent>
      </Sheet>
    </GuestFrame>
  );
}
