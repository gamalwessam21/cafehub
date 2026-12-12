import { Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowRight, Building2, CheckCircle2, CreditCard, History, Inbox, Layers, Rocket, Wallet } from "lucide-react";
import { PageHeader, Section } from "@/shared/components/layouts/PageHeader";
import { StatCard } from "@/shared/components/ui/StatCard";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { BarsChart, DonutChart, SplitBar } from "@/shared/components/ui/Charts";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { Button } from "@/shared/components/ui/button";
import { useI18n } from "@/i18n";
import { useData } from "@/state/demo/hooks";
import { DEMO, planPrice } from "@/state/demo/config";
import { DAY, startOfDay } from "@/state/demo/util";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { useAdminMeQuery, useAdminOnboardingRequestsQuery, useAdminPlansQuery } from "@/backend/query/use-api-queries";
import { ApiError } from "@/backend/errors/api-error";

/** Platform-level metrics only (tenants, onboarding, subscriptions) — never café sales. */
export function AdminDashboardPage() {
  const { t, L, num, money, relative, dayMonth, lang } = useI18n();
  const data = useData();
  const isApi = resolveDomainSource("admin") === "api";
  const meQ = useAdminMeQuery(isApi);
  const reqQ = useAdminOnboardingRequestsQuery(isApi);
  const plansQ = useAdminPlansQuery(isApi);

  if (isApi) {
    const anyErr = meQ.error ?? reqQ.error ?? plansQ.error;
    const errMsg = anyErr instanceof ApiError ? anyErr.toUserMessage(lang) : anyErr ? t("Failed to load platform metrics.", "تعذر تحميل مؤشرات المنصة.") : null;
    const reqCount = reqQ.data?.items?.length ?? 0;
    const planCount = plansQ.data?.items?.length ?? 0;
    return (
      <>
        <PageHeader title={t("Platform dashboard", "لوحة المنصة")} description={meQ.data ? meQ.data.email : t("Live CafeHub platform overview.", "نظرة عامة مباشرة على منصة CafeHub.")} />
        <ApiStatusBanner isLoading={meQ.isLoading || reqQ.isLoading || plansQ.isLoading} errorMessage={errMsg} onRetry={() => { void meQ.refetch(); void reqQ.refetch(); void plansQ.refetch(); }} />
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard icon={Inbox} label={t("Onboarding requests", "طلبات الانضمام")} value={reqCount} format={(n) => num(n)} tone="dark" />
          <StatCard icon={Layers} label={t("Platform plans", "باقات المنصة")} value={planCount} format={(n) => num(n)} />
        </div>
      </>
    );
  }
  const active = data.tenants.filter((x) => x.status === "active");
  const pastDue = data.tenants.filter((x) => x.subscriptionStatus === "past_due");
  const pending = data.requests.filter((r) => r.review === "awaiting_review");
  const provisioning = data.requests.filter((r) => r.review === "approved" && r.provisioning !== "succeeded");
  const mrr = active.filter((x) => x.subscriptionStatus === "active").reduce((s, x) => s + (x.billing === "yearly" ? planPrice(x.planId, "yearly") / 12 : planPrice(x.planId, "monthly")), 0);
  const byPlan = DEMO.plans.map((p) => ({ name: L(p.name), value: data.tenants.filter((x) => x.planId === p.id && x.status === "active").length }));

  // Onboarding pipeline: payment, review and provisioning are separate states.
  const stages = [
    { key: "awaiting_payment", label: t("Awaiting payment", "بانتظار الدفع"), count: data.requests.filter((r) => r.review === "awaiting_payment").length, color: "var(--chart-4)" },
    { key: "awaiting_review", label: t("Paid · awaiting review", "مدفوع · بانتظار المراجعة"), count: pending.length, color: "var(--chart-2)" },
    { key: "provisioning", label: t("Approved · provisioning", "معتمد · قيد التجهيز"), count: provisioning.length, color: "var(--chart-3)" },
    { key: "live", label: t("Live tenants", "مستأجرون فعّالون"), count: data.requests.filter((r) => r.review === "approved" && r.provisioning === "succeeded").length, color: "var(--chart-1)" },
    { key: "rejected", label: t("Rejected", "مرفوض"), count: data.requests.filter((r) => r.review === "rejected").length, color: "var(--chart-5)" },
  ];

  // Registrations per week from real request records (last 8 weeks).
  const weekStart = startOfDay(Date.now()) - 6 * DAY;
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const from = weekStart - (7 - i) * 7 * DAY;
    const to = from + 7 * DAY;
    return { week: from, regs: data.requests.filter((r) => { const tt = new Date(r.createdAt).getTime(); return tt >= from && tt < to; }).length };
  });
  const totalRegs = weeks.reduce((s, w) => s + w.regs, 0);

  const subPays = [
    ...data.tenants.flatMap((tn) => tn.payments.map((p) => ({ p, tn: { name: tn.name } }))),
    ...data.requests.filter((r) => !r.tenantId).flatMap((r) => r.payments.map((p) => ({ p, tn: { name: r.cafeName } }))),
  ].sort((a, b) => b.p.at.localeCompare(a.p.at)).slice(0, 6);
  const audit = data.audit.filter((a) => a.scope === "platform").slice().sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);
  const subHealth = [
    { label: t("Active", "نشط"), value: data.tenants.filter((x) => x.subscriptionStatus === "active").length, color: "var(--chart-1)" },
    { label: t("Past due", "متأخر"), value: pastDue.length, color: "var(--chart-2)" },
    { label: t("Cancelled", "ملغى"), value: data.tenants.filter((x) => x.subscriptionStatus === "cancelled").length, color: "var(--chart-5)" },
  ];

  return (
    <>
      <PageHeader eyebrow={<DemoTag label={t("Demo platform data", "بيانات منصة تجريبية")} />} title={t("Platform overview", "نظرة عامة على المنصة")} description={t("Tenants, onboarding, subscriptions and provisioning across CafeHub. Café sales are never shown here.", "المستأجرون والانضمام والاشتراكات والتجهيز عبر CafeHub. لا تُعرض مبيعات المقاهي هنا.")}
        actions={<Button asChild><Link to="/admin/requests"><Inbox />{t("Review queue", "قائمة المراجعة")}{pending.length > 0 && <span className="num rounded-full bg-sand px-1.5 text-[11px] font-bold text-primary">{pending.length}</span>}</Link></Button>} />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={Wallet} tone="dark" label={t("Monthly recurring revenue", "الإيراد الشهري المتكرر")} value={mrr} format={(n) => money(n)} sub={t("Subscriptions only · demo prices", "اشتراكات فقط · أسعار تجريبية")} hint={t("Active subscriptions normalised to one month (yearly ÷ 12). Platform subscription revenue, not café sales.", "الاشتراكات النشطة محسوبة شهريًا (السنوي ÷ 12). إيراد اشتراكات المنصة وليس مبيعات المقاهي.")} />
        <StatCard icon={Building2} label={t("Active tenants", "المستأجرون النشطون")} value={active.length} format={(n) => num(n)} sub={t(`${data.tenants.length} registered in total`, `${data.tenants.length} مسجل إجمالًا`)} delay={60} />
        <StatCard icon={Inbox} label={t("Awaiting review", "بانتظار المراجعة")} value={pending.length} format={(n) => num(n)} sub={t("Paid, not yet approved", "مدفوع ولم يُعتمد بعد")} delay={120} />
        <StatCard icon={AlertTriangle} label={t("Past-due subscriptions", "اشتراكات متأخرة")} value={pastDue.length} format={(n) => num(n)} sub={t(`${provisioning.length} tenant(s) provisioning`, `${provisioning.length} قيد التجهيز`)} delay={180} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Section className="xl:col-span-8" icon={Layers} title={t("Onboarding pipeline", "مسار الانضمام")} description={t("Payment, approval and provisioning are independent steps. Provisioning starts only after approval.", "الدفع والاعتماد والتجهيز خطوات مستقلة. لا يبدأ التجهيز إلا بعد الاعتماد.")}>
          <SplitBar parts={stages.map((s) => ({ label: s.label, value: s.count, color: s.color }))} />
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {stages.map((s) => (
              <li key={s.key} className="rounded-xl border border-border p-3">
                <span className="flex min-h-8 items-start gap-1.5 text-[11px] leading-tight text-muted-foreground"><span className="mt-1 size-2 shrink-0 rounded-full" style={{ background: s.color }} /><span className="line-clamp-2">{s.label}</span></span>
                <p className="num mt-1 text-xl font-bold">{num(s.count)}</p>
              </li>
            ))}
          </ul>
          <p className="mb-2 mt-6 text-xs font-semibold text-ink">{t("Waiting for your review", "بانتظار مراجعتك")}</p>
          {pending.length === 0 ? <EmptyState icon={Inbox} title={t("No requests waiting", "لا توجد طلبات منتظرة")} description={t("New paid registrations appear here for review.", "التسجيلات المدفوعة الجديدة تظهر هنا للمراجعة.")} /> : (
            <ul className="divide-y divide-border">
              {pending.map((r) => (
                <li key={r.id} className="row-in flex flex-wrap items-center gap-3 py-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-chip font-bold text-primary">{r.cafeName.charAt(0)}</span>
                  <div className="min-w-0 flex-1"><p className="font-semibold">{r.cafeName}</p><p className="text-xs text-muted-foreground">{r.ownerName} · {r.city} · {relative(r.createdAt)}</p></div>
                  <StatusBadge status="paid" />
                  <Button asChild size="sm"><Link to="/admin/requests/$id" params={{ id: r.id }}>{t("Review", "مراجعة")}</Link></Button>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section className="xl:col-span-4" icon={Rocket} title={t("Provisioning status", "حالة التجهيز")} actions={<Button asChild variant="ghost" size="sm"><Link to="/admin/provisioning">{t("Open", "فتح")}</Link></Button>}>
          {provisioning.length === 0 ? <EmptyState icon={CheckCircle2} title={t("Nothing in progress", "لا شيء قيد التنفيذ")} description={t("Approved cafés appear here while their workspace is set up.", "تظهر المقاهي المعتمدة هنا أثناء تجهيز مساحتها.")} /> : (
            <ul className="space-y-3">
              {provisioning.map((r) => (
                <li key={r.id} className="rounded-xl border border-border p-3">
                  <div className="flex items-center justify-between gap-2"><p className="truncate font-semibold">{r.cafeName}</p><StatusBadge status={r.provisioning} /></div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-secondary transition-[width] duration-500" style={{ width: `${(r.provisioningStep / DEMO.provisioningSteps.length) * 100}%` }} /></div>
                  <p className="num mt-1 text-xs text-muted-foreground">{r.provisioningStep}/{DEMO.provisioningSteps.length} {t("steps", "خطوات")}</p>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section className="xl:col-span-4" icon={Building2} title={t("Active tenants by plan", "المستأجرون حسب الباقة")}>
          <DonutChart data={byPlan} fmt={(n) => num(n)} height={140} center={{ label: t("Active", "نشط"), value: num(active.length) }} />
        </Section>
        <Section className="xl:col-span-4" icon={CreditCard} title={t("Subscription health", "صحة الاشتراكات")} actions={<Button asChild variant="ghost" size="sm"><Link to="/admin/subscriptions">{t("Payments", "المدفوعات")}</Link></Button>}>
          <SplitBar parts={subHealth} />
          <ul className="mt-3 space-y-1.5 text-sm">
            {subHealth.map((s) => <li key={s.label} className="flex items-center gap-2"><span className="size-2 rounded-full" style={{ background: s.color }} /><span className="flex-1 text-muted-foreground">{s.label}</span><span className="num font-semibold">{num(s.value)}</span></li>)}
          </ul>
          <p className="mb-2 mt-5 text-xs font-semibold text-ink">{t("Latest subscription payments", "أحدث مدفوعات الاشتراك")}</p>
          <ul className="divide-y divide-border">
            {subPays.map(({ p, tn }) => (
              <li key={p.id} className="flex items-center gap-2 py-2 text-sm">
                <span className="min-w-0 flex-1"><span className="block truncate">{tn.name}</span><span className="num block text-xs text-muted-foreground">{dayMonth(p.at)}</span></span>
                <span className="num font-semibold">{money(p.amount)}</span>
                <StatusBadge status={p.status} />
              </li>
            ))}
          </ul>
        </Section>
        <Section className="xl:col-span-4" icon={Inbox} title={t("Registrations per week", "التسجيلات أسبوعيًا")} description={t(`${totalRegs} registration request(s) in the last 8 weeks`, `${totalRegs} طلب تسجيل في آخر 8 أسابيع`)}>
          <BarsChart data={weeks as never} dataKey="regs" xKey="week" fmt={(n) => num(n)} xFmt={(v) => dayMonth(Number(v))} height={200} names={{ regs: t("Registrations", "التسجيلات") }} />
        </Section>

        <Section className="xl:col-span-12" icon={History} title={t("Platform activity", "نشاط المنصة")} actions={<Button asChild variant="ghost" size="sm"><Link to="/admin/audit">{t("Audit log", "سجل التدقيق")}<ArrowRight className="flip-rtl" /></Link></Button>}>
          <ul className="grid gap-x-8 gap-y-3 md:grid-cols-2">
            {audit.map((a) => (
              <li key={a.id} className="flex gap-3 text-sm">
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-secondary" />
                <div className="min-w-0"><p className="truncate"><span className="font-semibold">{L(a.action)}</span> · {a.target}</p><p className="text-xs text-muted-foreground">{a.actor} · {relative(a.at)}</p></div>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </>
  );
}
