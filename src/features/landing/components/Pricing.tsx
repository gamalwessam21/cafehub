import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { Reveal } from "@/shared/components/brand/Reveal";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { useI18n } from "@/i18n";
import { DEMO, planPrice } from "@/state/demo/config";
import { cn } from "@/shared/utils/cn";
import { LP } from "@/assets/lp";
import { SectionHeading } from "./SectionHeading";
import { getActiveDataSourceMode } from "@/backend/config/data-source.config";

export function Pricing() {
  const { t, L, money } = useI18n();
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const isApi = getActiveDataSourceMode() === "api";

  if (isApi) {
    return (
      <section id="pricing" className="relative overflow-hidden py-16 lg:py-24">
        <img src={LP.pricingCoffeeBag} alt="" className="pointer-events-none absolute left-0 top-[8%] z-0 hidden w-[16%] lg:block" />
        <img src={LP.pricingIcedCoffee} alt="" className="float-slower pointer-events-none absolute right-0 top-[4%] z-0 hidden w-[13%] lg:block" />
        <img src={LP.pricingLeaves} alt="" className="pointer-events-none decor-mirror-rtl absolute -bottom-4 end-0 z-0 hidden w-[8%] lg:block" />
        <div className="container-page relative z-10">
          <SectionHeading
            title={t("Start With Your Café Plan", "ابدأ باقة مقهاك")}
            sub={t("Register your café using your assigned plan version ID, or sign in if your workspace is already active.", "سجّل مقهاك باستخدام معرف الباقة المخصص لك، أو سجّل الدخول إذا كانت مساحة عملك مفعّلة.")}
          />
          <div className="mx-auto mt-10 flex max-w-xl flex-wrap items-center justify-center gap-4">
            <Link to="/get-started" className="press inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary-deep">
              {t("Create café account", "إنشاء حساب مقهى")}
              <ArrowRight className="size-4 flip-rtl" />
            </Link>
            <Link to="/login" className="press inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 text-sm font-semibold text-ink hover:bg-accent">
              {t("Sign in to existing café", "تسجيل الدخول لمقهى قائم")}
            </Link>
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            {t("Every café registration is reviewed by our team before your workspace goes live.", "كل تسجيل مقهى يراجعه فريقنا قبل تفعيل مساحة عملك.")}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section id="pricing" className="relative overflow-hidden py-16 lg:py-24">
      <img src={LP.pricingCoffeeBag} alt="" className="pointer-events-none absolute left-0 top-[8%] z-0 hidden w-[16%] lg:block" />
      <img src={LP.pricingIcedCoffee} alt="" className="float-slower pointer-events-none absolute right-0 top-[4%] z-0 hidden w-[13%] lg:block" />
      <img src={LP.pricingLeaves} alt="" className="pointer-events-none decor-mirror-rtl absolute -bottom-4 end-0 z-0 hidden w-[8%] lg:block" />
      <div className="container-page relative z-10">
        <SectionHeading title={t("Simple Transparent Pricing", "أسعار واضحة ومن غير لف ودوران")} sub={t("Choose the plan your café needs.", "اختار الباقة اللي تناسب كافيهك.")} />
        <Reveal className="mt-8 flex flex-col items-center gap-3">
          <div role="tablist" aria-label={t("Billing period", "طريقة الدفع")} className="inline-flex rounded-xl border border-border bg-card p-1 shadow-card">
            {(["monthly", "yearly"] as const).map((b) => (
              <button key={b} role="tab" aria-selected={billing === b} onClick={() => setBilling(b)} className={cn("press rounded-lg px-5 py-2 text-sm font-semibold transition-colors", billing === b ? "bg-primary text-primary-foreground" : "text-ink hover:bg-accent")}>
                {b === "monthly" ? t("Monthly", "شهري") : t("Yearly", "سنوي")}
                {b === "yearly" && <span className={cn("ms-2 rounded-md px-1.5 py-0.5 text-[10px]", billing === b ? "bg-sand text-primary" : "bg-chip text-secondary")}>-{DEMO.yearlyDiscount * 100}%</span>}
              </button>
            ))}
          </div>
          {getActiveDataSourceMode() !== "api" && <DemoTag label={t("Demo pricing — final plans are not yet approved", "أسعار تجريبية — الباقات النهائية لسه متحددتش")} />}
        </Reveal>
        <ul className="mx-auto mt-12 grid max-w-6xl items-stretch gap-6 md:grid-cols-3">
          {DEMO.plans.map((plan, i) => {
            const popular = !!plan.popular;
            const price = planPrice(plan.id, billing);
            const monthlyEq = billing === "yearly" ? price / 12 : price;
            return (
              <Reveal as="li" key={plan.id} delay={i * 110} className={cn("relative flex flex-col rounded-2xl bg-tint/95 p-6 ring-1 ring-border transition-shadow duration-500", popular && "z-10 bg-card ring-2 ring-secondary shadow-glow md:-my-2 md:py-8")}>
                {popular && <span className="absolute -top-3 start-1/2 -translate-x-1/2 rounded-full bg-secondary px-4 py-1 text-[11px] font-bold uppercase tracking-wide text-secondary-foreground rtl:translate-x-1/2">{t("Most popular", "الأكتر طلبًا")}</span>}
                <h3 className={cn("text-2xl font-bold", popular ? "text-secondary" : "text-ink")}>{L(plan.name)}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{L(plan.tagline)}</p>
                <div className="mt-6 flex items-end gap-2 border-y border-border py-5">
                  <span className="num text-3xl font-bold leading-none text-ink">{money(monthlyEq)}</span>
                  <span className="pb-0.5 text-sm text-muted-foreground">/{t("month", "شهر")}</span>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  {billing === "yearly" ? t(`Billed yearly (${money(price)}/year)`, `بتدفع مرة في السنة (${money(price)}/سنة)`) : t("Billed monthly", "بتدفع كل شهر")}
                </p>
                <ul className="mt-5 flex-1 space-y-3">
                  {plan.entitlements.map((f) => (
                    <li key={f.en} className="flex items-start gap-3 text-sm text-ink">
                      <span className={cn("mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full text-primary-foreground", popular ? "bg-secondary" : "bg-primary")}>
                        <Check className="size-3" strokeWidth={3} aria-hidden />
                      </span>
                      {L(f)}
                    </li>
                  ))}
                </ul>
                <Link to="/get-started" search={{ plan: plan.id, billing }} className={cn("press mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold transition-colors", popular ? "bg-secondary text-secondary-foreground hover:brightness-95" : "bg-primary text-primary-foreground hover:bg-primary-deep")}>
                  {t(`Choose ${plan.name.en}`, `اختار ${plan.name.ar}`)}
                  <ArrowRight className="size-4 flip-rtl" />
                </Link>
              </Reveal>
            );
          })}
        </ul>
        <p className="mt-8 text-center text-sm text-muted-foreground">
          {getActiveDataSourceMode() === "api"
            ? t("Every café registration is reviewed by our team before your workspace goes live.", "كل تسجيل مقهى يراجعه فريقنا قبل تفعيل مساحة عملك.")
            : t("No fixed branch or table caps in the demo. Every plan is reviewed by our team before your café goes live.", "مفيش حد ثابت لعدد الفروع أو الترابيزات في النسخة التجريبية. وكل اشتراك فريقنا بيراجعه قبل ما الكافيه يشتغل.")}
        </p>
      </div>
    </section>
  );
}
