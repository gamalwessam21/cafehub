import { useState } from "react";
import { BadgeCheck, CalendarClock, CreditCard, Receipt } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Section } from "@/shared/components/layouts/PageHeader";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { ConfirmDialog } from "@/shared/components/ui/ConfirmDialog";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { useOwnerScope } from "../hooks/scope";
import { Button } from "@/shared/components/ui/button";
import { useI18n } from "@/i18n";
import { demo } from "@/state/demo/store";
import { DEMO, planPrice } from "@/state/demo/config";
import { DAY } from "@/state/demo/util";
import { cn } from "@/shared/utils/cn";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { useTenantSubscriptionQuery } from "@/backend/query/use-api-queries";
import { ApiError } from "@/backend/errors/api-error";

export function OwnerSubscriptionPage() {
  const { t, L, money, date, lang } = useI18n();
  const { tenant } = useOwnerScope();
  const isApi = resolveDomainSource("owner") === "api";
  const slug = getActiveTenantSlug();
  const subQuery = useTenantSubscriptionQuery(slug, isApi);
  const [renew, setRenew] = useState(false);
  const [change, setChange] = useState<string | null>(null);

  if (isApi) {
    const errMsg = !slug
      ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
      : subQuery.error instanceof ApiError
        ? subQuery.error.toUserMessage(lang)
        : subQuery.isError
          ? t("Failed to load subscription.", "تعذر تحميل الاشتراك.")
          : null;
    const sub = subQuery.data;
    return (
      <>
        <PageHeader title={t("Subscription", "الاشتراك")} description={t("Live subscription overview from CafeHub backend.", "نظرة عامة على الاشتراك المباشر من خادم CafeHub.")} />
        <ApiStatusBanner isLoading={subQuery.isLoading} errorMessage={errMsg} onRetry={() => void subQuery.refetch()} />
        {sub && (
          <Section title={t("Current plan", "الباقة الحالية")}>
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <span className="font-semibold">{sub.planName}</span>
              <StatusBadge status={String(sub.status)} />
            </div>
          </Section>
        )}
      </>
    );
  }
  if (!tenant) return <EmptyState icon={CreditCard} title={t("No subscription found", "لا يوجد اشتراك")} />;
  const plan = DEMO.plans.find((p) => p.id === tenant.planId) ?? DEMO.plans[0];
  const daysLeft = Math.ceil((new Date(tenant.renewsAt).getTime() - Date.now()) / DAY);
  const pays = tenant.payments.slice().sort((a, b) => b.at.localeCompare(a.at));
  const periodLabel = tenant.billing === "yearly" ? t("Yearly", "سنوي") : t("Monthly", "شهري");
  return (
    <>
      <PageHeader title={t("Subscription", "الاشتراك")} description={t("Your CafeHub plan, renewal and subscription payments. Plan prices are demo placeholders.", "خطة CafeHub والتجديد ومدفوعات الاشتراك. الأسعار تجريبية.")} actions={<DemoTag label={t("Demo billing", "فوترة تجريبية")} />} />
      <div className="grid gap-6 xl:grid-cols-3">
        <Section className="xl:col-span-2" icon={BadgeCheck} title={t("Current plan", "الخطة الحالية")}>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-2xl font-bold text-ink">{L(plan.name)}</p>
              <p className="text-sm text-muted-foreground">{L(plan.tagline)}</p>
              <p className="num mt-3 text-lg font-bold">{money(planPrice(plan.id, tenant.billing))} <span className="text-sm font-normal text-muted-foreground">/ {tenant.billing === "yearly" ? t("year", "سنة") : t("month", "شهر")}</span></p>
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={tenant.subscriptionStatus === "active" ? "active" : tenant.subscriptionStatus} />
              <StatusBadge status="info" label={periodLabel} />
            </div>
          </div>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {plan.entitlements.map((e, i) => <li key={i} className="flex items-center gap-2 text-sm"><BadgeCheck className="size-4 shrink-0 text-success" />{L(e)}</li>)}
          </ul>
          <p className="mt-4 text-xs text-muted-foreground">{t("Entitlements shown are demo descriptions; no branch or table limits are enforced in this prototype.", "المزايا المعروضة أوصاف تجريبية؛ لا توجد حدود فروع أو طاولات مفروضة في هذا النموذج.")}</p>
        </Section>
        <Section icon={CalendarClock} title={t("Renewal", "التجديد")}>
          <p className="num text-3xl font-bold text-ink">{daysLeft >= 0 ? daysLeft : 0}<span className="ms-1 text-sm font-normal text-muted-foreground">{t("days left", "يوم متبقٍ")}</span></p>
          <p className="num mt-1 text-sm text-muted-foreground">{daysLeft >= 0 ? t(`Renews on ${date(tenant.renewsAt, "long")}`, `يتجدد في ${date(tenant.renewsAt, "long")}`) : t(`Renewal was due on ${date(tenant.renewsAt, "long")}`, `كان التجديد مستحقًا في ${date(tenant.renewsAt, "long")}`)}</p>
          {tenant.subscriptionStatus === "past_due" && <p className="mt-3 rounded-xl bg-warning-soft p-3 text-sm text-warning">{t("Your last renewal payment didn't go through. Pay now to avoid suspension.", "لم تكتمل دفعة التجديد الأخيرة. ادفع الآن لتجنب الإيقاف.")}</p>}
          <Button className="mt-4 w-full" variant={tenant.subscriptionStatus === "past_due" ? "default" : "outline"} onClick={() => setRenew(true)}><CreditCard />{tenant.subscriptionStatus === "past_due" ? t("Pay renewal now", "ادفع التجديد الآن") : t("Renew early", "تجديد مبكر")}</Button>
        </Section>
        <Section className="xl:col-span-3" icon={Receipt} title={t("Subscription payments", "مدفوعات الاشتراك")} description={t("Subscription payment is separate from approval and workspace setup.", "دفع الاشتراك منفصل عن الاعتماد وتجهيز مساحة العمل.")}>
          {pays.length === 0 ? <EmptyState icon={Receipt} title={t("No payments yet", "لا مدفوعات بعد")} /> : (
            <ul className="divide-y divide-border">
              {pays.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                  <span className="num min-w-24 font-mono text-xs" dir="ltr">{p.reference}</span>
                  <span className="num flex-1 text-muted-foreground">{date(p.at, "medium")} · {p.period === "yearly" ? t("Yearly", "سنوي") : t("Monthly", "شهري")} · {p.method === "card" ? t("Card", "بطاقة") : p.method === "wallet" ? t("Mobile wallet", "محفظة") : "InstaPay"}</span>
                  <span className="num font-semibold">{money(p.amount)}</span>
                  <StatusBadge status={p.status} />
                </li>
              ))}
            </ul>
          )}
        </Section>
        <Section className="xl:col-span-3" title={t("Other plans", "خطط أخرى")} description={t("Plan changes are reviewed by the CafeHub team.", "يراجع فريق CafeHub تغييرات الخطط.")}>
          <div className="grid gap-4 md:grid-cols-3">
            {DEMO.plans.map((p) => (
              <div key={p.id} className={cn("flex flex-col rounded-2xl border p-4", p.id === plan.id ? "border-secondary bg-chip/50" : "border-border")}>
                <p className="font-bold">{L(p.name)}</p>
                <p className="text-xs text-muted-foreground">{L(p.tagline)}</p>
                <p className="num mt-2 font-semibold">{money(planPrice(p.id, tenant.billing))}</p>
                <Button className="mt-auto" size="sm" variant={p.id === plan.id ? "ghost" : "outline"} disabled={p.id === plan.id} onClick={() => setChange(p.id)} style={{ marginTop: 12 }}>
                  {p.id === plan.id ? t("Current plan", "الخطة الحالية") : t("Request change", "طلب التغيير")}
                </Button>
              </div>
            ))}
          </div>
        </Section>
      </div>
      <ConfirmDialog open={renew} onOpenChange={setRenew} title={t("Pay renewal (demo)?", "دفع التجديد (تجريبي)؟")} description={t(`A simulated card payment of ${money(planPrice(plan.id, tenant.billing))} will be recorded. No real charge is made.`, `سيتم تسجيل دفعة بطاقة محاكاة بقيمة ${money(planPrice(plan.id, tenant.billing))}. لا يتم خصم حقيقي.`)} confirmLabel={t("Pay now", "ادفع الآن")}
        onConfirm={() => { demo.retrySubscriptionPayment(tenant.id); toast.success(t("Renewal paid (demo)", "تم دفع التجديد (تجريبي)")); }} />
      <ConfirmDialog open={!!change} onOpenChange={(o) => !o && setChange(null)} title={t("Request a plan change?", "طلب تغيير الخطة؟")} description={t("The CafeHub team will review the request. Your current plan stays active meanwhile. (Demo — no request is sent.)", "سيراجع فريق CafeHub الطلب، وتبقى خطتك الحالية فعالة. (تجريبي — لا يُرسل طلب.)")} confirmLabel={t("Send request", "إرسال الطلب")}
        onConfirm={() => { toast.success(t("Plan change request noted (demo)", "تم تسجيل طلب تغيير الخطة (تجريبي)")); setChange(null); }} />
    </>
  );
}
