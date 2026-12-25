import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Banknote, Check, ChefHat, ClipboardCheck, ConciergeBell, CreditCard, Loader2, PartyPopper, Plus, ShieldAlert, Star, Wifi, XCircle } from "lucide-react";
import { toast } from "sonner";
import { GuestFrame, GuestMessage } from "@/features/guest/components/GuestFrame";
import { ReceiptView } from "@/components/orders/Receipt";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { Button } from "@/shared/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet";
import { useI18n } from "@/i18n";
import { useData, useSession } from "@/state/demo/hooks";
import { demo } from "@/state/demo/store";
import { billSummary } from "@/state/demo/selectors";
import { cn } from "@/shared/utils/cn";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug, isValidTenantSlug } from "@/backend/tenant/tenant-context";
import { useGuestOrderDetailQuery, useGuestReceiptQuery } from "@/backend/query/use-api-queries";
import { adaptApiGuestOrder } from "@/backend/adapters/domain-adapters";
import { ApiError } from "@/backend/errors/api-error";

const STEPS = [
  { key: "pending", icon: ClipboardCheck, en: "Sent", ar: "أُرسل" },
  { key: "accepted", icon: Check, en: "Accepted", ar: "مقبول" },
  { key: "preparing", icon: ChefHat, en: "Preparing", ar: "قيد التحضير" },
  { key: "ready", icon: ConciergeBell, en: "Ready", ar: "جاهز" },
  { key: "served", icon: PartyPopper, en: "Served", ar: "تم التقديم" },
] as const;

export function GuestOrderPage({ tableId, orderId, cafeSlug }: { tableId: string; orderId: string; cafeSlug?: string }) {
  const isApi = resolveDomainSource("guest") === "api";
  if (isApi) return <ApiGuestOrder tableId={tableId} orderId={orderId} cafeSlug={cafeSlug} />;
  return <DemoGuestOrder tableId={tableId} orderId={orderId} />;
}

function ApiGuestOrder({ tableId, orderId, cafeSlug }: { tableId: string; orderId: string; cafeSlug?: string }) {
  const { t, money, lang } = useI18n();
  const routeSlug = cafeSlug && isValidTenantSlug(cafeSlug) ? cafeSlug.trim().toLowerCase() : null;
  const slug = routeSlug ?? getActiveTenantSlug();
  const orderQ = useGuestOrderDetailQuery(slug, orderId, Boolean(slug));
  const adapted = orderQ.data ? adaptApiGuestOrder(orderQ.data) : null;
  const receiptQ = useGuestReceiptQuery(slug, adapted?.billReference ?? null, Boolean(slug) && !!adapted?.billReference);

  const errMsg = !slug
    ? t(
        "Café link is missing its identifier (?cafe=slug). Please scan the table QR code again.",
        "رابط المقهى لا يحتوي على معرف المقهى (?cafe=slug). يرجى مسح كود الطاولة مجددًا.",
      )
    : orderQ.error instanceof ApiError
      ? orderQ.error.toUserMessage(lang)
      : orderQ.isError
        ? t("Failed to load order.", "تعذر تحميل الطلب.")
        : null;
  return (
    <div className="mx-auto min-h-screen max-w-xl bg-background px-4 py-6">
      <Link
        to="/t/$tableId"
        params={{ tableId }}
        search={routeSlug ? { cafe: routeSlug } : {}}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground"
      >
        <ArrowLeft className="size-4 flip-rtl" />
        {t("Menu", "القائمة")}
      </Link>
      <div className="mt-4">
        <ApiStatusBanner isLoading={Boolean(slug) && orderQ.isLoading} errorMessage={errMsg} onRetry={() => { if (slug) void orderQ.refetch(); }} />
      </div>
      {adapted && (
        <div className="surface-card mt-4 space-y-3 p-5 text-sm">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold">{t("Order", "طلب")} #{adapted.orderNumber}</h1>
            <StatusBadge status={adapted.status} />
          </div>
          <ul className="divide-y">
            {adapted.items.map((item) => (
              <li key={item.id} className="flex justify-between py-2">
                <span>{item.qty}× {item.name}</span>
                {item.sizeName && <span className="text-muted-foreground">{item.sizeName}</span>}
              </li>
            ))}
          </ul>
          <div className="flex justify-between border-t pt-3 font-bold">
            <span>{t("Total", "الإجمالي")}</span>
            <span className="num">{money(adapted.total)}</span>
          </div>
          {receiptQ.data && (
            <div className="border-t pt-3 text-xs text-muted-foreground">
              {t("Receipt", "إيصال")}: <b dir="ltr">{receiptQ.data.receiptNumber}</b>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function DemoGuestOrder({ tableId, orderId }: { tableId: string; orderId: string }) {
  const { t, L, money, time } = useI18n();
  const data = useData();
  const session = useSession();
  const o = data.orders.find((x) => x.id === orderId);
  const table = data.tables.find((x) => x.id === tableId)!;
  const branch = data.branches.find((b) => b.id === table.branchId)!;
  const cafe = data.cafes.find((c) => c.id === branch.cafeId)!;
  const [payOpen, setPayOpen] = useState(false);
  const [online, setOnline] = useState<"idle" | "processing" | "failed">("idle");
  const [outcome, setOutcome] = useState<"success" | "failure">("success");
  const s = o ? billSummary(data, o.billId) : null;
  // resolve online processing from store updates
  const pendingOnline = s?.payments.find((p) => p.method === "online" && p.initiatedBy === "guest" && p.status === "pending");
  const lastOnline = s?.payments.filter((p) => p.method === "online" && p.initiatedBy === "guest").at(-1);
  useEffect(() => {
    if (online !== "processing" || pendingOnline) return;
    if (lastOnline?.status === "confirmed") { setOnline("idle"); setPayOpen(false); toast.success(t("Payment successful", "تم الدفع بنجاح")); }
    else if (lastOnline?.status === "failed") setOnline("failed");
  }, [online, pendingOnline, lastOnline?.status, t]);

  if (!o || o.tableId !== tableId) return <GuestFrame cafe={cafe} table={table}><GuestMessage icon={<ShieldAlert className="size-7" />} title={t("Order not found", "الطلب غير موجود")} body={t("This order doesn't exist at this table.", "هذا الطلب غير موجود على هذه الطاولة.")} action={<Button asChild><Link to="/t/$tableId" params={{ tableId }}>{t("Back to menu", "العودة للقائمة")}</Link></Button>} /></GuestFrame>;
  if (o.deviceId && o.deviceId !== session.deviceId) return <GuestFrame cafe={cafe} table={table}><GuestMessage icon={<ShieldAlert className="size-7" />} title={t("This order belongs to another phone", "هذا الطلب يخص هاتفًا آخر")} body={t("For privacy, order details are only visible on the phone that placed the order.", "للخصوصية، تفاصيل الطلب تظهر فقط على الهاتف الذي أرسله.")} action={<Button asChild><Link to="/t/$tableId" params={{ tableId }}>{t("Back to menu", "العودة للقائمة")}</Link></Button>} /></GuestFrame>;

  const idx = o.status === "rejected" ? -1 : STEPS.findIndex((x) => x.key === o.status);
  const cashPending = s?.payments.find((p) => p.method === "cash" && p.status === "pending");
  const tokens = data.wifiTokens.filter((w) => w.billId === o.billId);

  const payCash = () => { demo.guestPay(o.billId, "cash"); setPayOpen(false); toast.success(t("A staff member is coming to collect cash", "أحد الموظفين في الطريق لاستلام النقدية")); };
  const payOnline = () => { setOnline("processing"); demo.guestPay(o.billId, "online", outcome); };

  return (
    <GuestFrame cafe={cafe} table={table}>
      <div className="page-enter space-y-5 px-4 pb-32 pt-4">
        <Link to="/t/$tableId" params={{ tableId }} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground"><ArrowLeft className="size-4 flip-rtl" />{t("Menu", "القائمة")}</Link>
        <div className="flex items-center justify-between"><h1 className="text-2xl font-bold">{t("Order", "طلب")} <span className="num">#{o.number}</span></h1><StatusBadge status={o.status} /></div>

        {o.status === "rejected" ? (
          <div className="row-in rounded-3xl bg-danger-soft p-5">
            <XCircle className="size-8 text-destructive" />
            <p className="mt-2 text-lg font-bold">{t("Sorry, the café couldn't accept this order", "عذرًا، لم يتمكن المقهى من قبول هذا الطلب")}</p>
            <p className="mt-1 text-sm">{t("Reason", "السبب")}: {o.rejectionReason}</p>
            <p className="mt-1 text-xs text-muted-foreground">{t("You won't be charged for it.", "لن يتم احتساب أي مبلغ.")}</p>
            <Button asChild className="mt-4"><Link to="/t/$tableId" params={{ tableId }}>{t("Back to menu", "العودة للقائمة")}</Link></Button>
          </div>
        ) : (
          <section className="surface-card p-5" aria-live="polite">
            <p className="text-lg font-bold">
              {o.status === "pending" ? t("Waiting for the café to accept…", "في انتظار قبول المقهى…") : o.status === "accepted" ? t("Accepted! It's in the queue.", "تم القبول! الطلب في قائمة التحضير.") : o.status === "preparing" ? t("Your order is being prepared", "جارٍ تحضير طلبك") : o.status === "ready" ? t("Ready — it's on its way to you", "جاهز — في الطريق إليك") : t("Enjoy! Your order was served.", "بالهنا! تم تقديم طلبك.")}
            </p>
            <ol className="mt-5 flex items-start justify-between">
              {STEPS.map((st, i) => {
                const done = i <= idx;
                const Icon = st.icon;
                return (
                  <li key={st.key} className="relative flex flex-1 flex-col items-center text-center">
                    {i > 0 && <span className={cn("absolute end-1/2 top-5 h-0.5 w-full -translate-y-1/2 transition-colors duration-500 rtl:translate-x-0", done ? "bg-secondary" : "bg-border")} aria-hidden />}
                    <span className={cn("relative z-10 grid size-10 place-items-center rounded-full border-2 transition-all duration-500", done ? "border-secondary bg-secondary text-secondary-foreground" : "border-border bg-card text-muted-foreground", i === idx && o.status !== "served" && "status-pulse")}><Icon className="size-4" /></span>
                    <span className={cn("mt-1.5 text-[11px]", done ? "font-semibold" : "text-muted-foreground")}>{t(st.en, st.ar)}</span>
                  </li>
                );
              })}
            </ol>
            <p className="mt-4 text-xs text-muted-foreground">{t("Sent at", "أُرسل في")} {time(o.createdAt)} · {t("Submitted orders can't be edited. Need a change? Ask a staff member.", "لا يمكن تعديل الطلب بعد الإرسال. تحتاج تغييرًا؟ اطلب أحد الموظفين.")}</p>
          </section>
        )}

        <section className="surface-card p-5">
          <p className="mb-3 font-bold">{t("Items", "الأصناف")}</p>
          <ul className="space-y-2 text-sm">
            {o.items.map((i) => <li key={i.id} className="flex justify-between gap-3"><span>{i.qty}× {L(i.name)}{i.variant && <span className="text-muted-foreground"> · {L(i.variant)}</span>}</span><span className="num shrink-0">{money(i.unitPrice * i.qty)}</span></li>)}
            {o.wifi.map((w) => <li key={w.id} className="flex justify-between gap-3"><span className="flex items-center gap-1.5"><Wifi className="size-3.5" />{L(w.name)}</span><span className="num">{money(w.price)}</span></li>)}
          </ul>
          {s && o.status !== "rejected" && (
            <div className="mt-4 space-y-1 border-t pt-3 text-sm">
              <div className="flex justify-between font-bold"><span>{t("Total", "الإجمالي")}</span><span className="num">{money(s.total)}</span></div>
              {s.paid > 0 && <div className="flex justify-between text-success"><span>{t("Paid", "المدفوع")}</span><span className="num">{money(s.paid)}</span></div>}
              {!s.fullyPaid && <div className="flex justify-between"><span>{t("Remaining", "المتبقي")}</span><span className="num font-bold">{money(s.remaining)}</span></div>}
            </div>
          )}
        </section>

        {s && o.status !== "rejected" && !s.fullyPaid && (
          <section className="surface-card p-5">
            <p className="font-bold">{t("Payment", "الدفع")}</p>
            {o.status === "pending" ? <p className="mt-1 text-sm text-muted-foreground">{t("You can pay once the café accepts your order.", "يمكنك الدفع بعد قبول المقهى لطلبك.")}</p> : cashPending ? (
              <div className="row-in mt-3 flex items-center gap-3 rounded-2xl bg-warning-soft p-4 text-sm"><Banknote className="size-6 text-warning" /><div><p className="font-semibold">{t("Cash payment requested", "تم طلب الدفع نقدًا")}</p><p className="text-xs text-muted-foreground">{t(`Please hand ${money(cashPending.amount)} to a staff member. They'll confirm it in the system.`, `من فضلك سلّم ${money(cashPending.amount)} لأحد الموظفين وسيؤكد الاستلام.`)}</p></div></div>
            ) : (
              <>
                <p className="mt-1 text-sm text-muted-foreground">{t("Pay whenever you're ready — cash or online.", "ادفع وقتما تريد — نقدًا أو أونلاين.")}</p>
                <Button size="lg" className="mt-3 w-full" onClick={() => { setOnline("idle"); setPayOpen(true); }}>{t(`Pay ${money(s.remaining)}`, `ادفع ${money(s.remaining)}`)}</Button>
              </>
            )}
          </section>
        )}

        {s?.fullyPaid && (
          <section className="row-in space-y-4">
            <div className="flex items-center gap-3 rounded-2xl bg-success-soft p-4"><PartyPopper className="icon-pop size-6 text-success" /><div><p className="font-bold">{t("Bill fully paid — thank you!", "تم سداد الفاتورة بالكامل — شكرًا لك!")}</p><p className="text-xs text-muted-foreground">{t("Your digital receipt is below.", "إيصالك الرقمي بالأسفل.")}</p></div></div>
            {tokens.length > 0 && <p className="text-center text-sm font-semibold"><Wifi className="me-1 inline size-4" />{t("Your WiFi token is on the receipt.", "كود الواي فاي على الإيصال.")}</p>}
            <ReceiptView billId={o.billId} />
            <div className="surface-card p-5 text-center">
              <div className="flex justify-center gap-1 text-sand">{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="size-6 fill-current" />)}</div>
              <p className="mt-2 font-bold">{t(`Enjoyed ${L(cafe.name)}?`, `استمتعت في ${L(cafe.name)}؟`)}</p>
              <p className="text-sm text-muted-foreground">{t("A quick Google review helps the café a lot.", "تقييم سريع على جوجل يساعد المقهى كثيرًا.")}</p>
              <Button variant="outline" className="mt-3" onClick={() => { if (cafe.googleReviewUrl) window.open(cafe.googleReviewUrl, "_blank", "noopener"); else toast(t("Review link not set (demo)", "رابط التقييم غير محدد (تجريبي)")); }}>{t("Leave a review", "اكتب تقييمًا")}</Button>
              <div className="mt-2"><DemoTag label={t("Opens the café's review link", "يفتح رابط تقييم المقهى")} /></div>
            </div>
          </section>
        )}
      </div>

      {o.status !== "pending" && (
        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-xl p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Button asChild size="xl" variant="coffee" className="w-full shadow-pop"><Link to="/t/$tableId" params={{ tableId }}><Plus />{t("Order more", "اطلب المزيد")}</Link></Button>
        </div>
      )}

      <Sheet open={payOpen} onOpenChange={(v) => online !== "processing" && setPayOpen(v)}>
        <SheetContent side="bottom" className="mx-auto max-w-xl rounded-t-3xl px-5 pb-8 pt-6">
          <SheetHeader className="px-0 text-start"><SheetTitle>{t("How would you like to pay?", "كيف تحب أن تدفع؟")}</SheetTitle><SheetDescription className="num">{s && money(s.remaining)}</SheetDescription></SheetHeader>
          {online === "processing" ? (
            <div className="flex flex-col items-center py-10 text-center"><Loader2 className="size-10 animate-spin text-secondary" /><p className="mt-4 font-semibold">{t("Processing payment…", "جارٍ معالجة الدفع…")}</p><p className="text-xs text-muted-foreground">{t("Don't close this page.", "لا تغلق هذه الصفحة.")}</p></div>
          ) : (
            <div className="mt-4 space-y-3">
              {online === "failed" && <p role="alert" className="row-in rounded-xl bg-danger-soft p-3 text-sm text-destructive">{t("Payment failed — you weren't charged. Try again or pay cash.", "فشل الدفع — لم يتم خصم أي مبلغ. حاول مجددًا أو ادفع نقدًا.")}</p>}
              <button onClick={payCash} className="press surface-card flex w-full items-center gap-4 p-4 text-start"><span className="grid size-12 place-items-center rounded-xl bg-chip text-primary"><Banknote className="size-6" /></span><div className="flex-1"><p className="font-bold">{t("Cash", "نقدًا")}</p><p className="text-xs text-muted-foreground">{t("A staff member will collect it at your table.", "سيستلمها أحد الموظفين على طاولتك.")}</p></div></button>
              <div className="surface-card p-4">
                <div className="flex items-center gap-4"><span className="grid size-12 place-items-center rounded-xl bg-info-soft text-info"><CreditCard className="size-6" /></span><div className="flex-1"><p className="font-bold">{t("Pay online", "ادفع أونلاين")}</p><p className="text-xs text-muted-foreground">{t("Card or mobile wallet", "بطاقة أو محفظة إلكترونية")}</p></div></div>
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-muted p-2 text-xs"><span className="flex-1"><DemoTag label={t("Simulated gateway — outcome", "بوابة تجريبية — النتيجة")} /></span>{(["success", "failure"] as const).map((k) => <button key={k} onClick={() => setOutcome(k)} aria-pressed={outcome === k} className={cn("press rounded-lg px-2.5 py-1 font-semibold", outcome === k ? "bg-card shadow-card" : "text-muted-foreground")}>{k === "success" ? t("Success", "نجاح") : t("Failure", "فشل")}</button>)}</div>
                <Button size="lg" className="mt-3 w-full" onClick={payOnline}>{online === "failed" ? t("Try again", "حاول مجددًا") : t("Continue to payment", "متابعة الدفع")}</Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </GuestFrame>
  );
}
