import { Link } from "@tanstack/react-router";
import { Bean, Globe, MonitorSmartphone, Smile, ThumbsUp, TrendingUp } from "lucide-react";
import { Reveal } from "@/shared/components/brand/Reveal";
import { Button } from "@/shared/components/ui/button";
import { useI18n } from "@/i18n";
import { LP } from "@/assets/lp";
import { SectionHeading } from "./SectionHeading";

export function AppShowcase() {
  const { t } = useI18n();
  const stats = [
    { icon: Bean, value: "500+", label: t("Cafés world wide", "كافيه حوالين العالم") },
    { icon: Smile, value: "100K+", label: t("Happy customers", "زبون مبسوط") },
    { icon: TrendingUp, value: "35%", label: t("Average order value lift", "زيادة في متوسط الطلب") },
    { icon: ThumbsUp, value: "4.9/5", label: t("Customer satisfaction", "رضا الزباين") },
  ];
  return (
    <section className="relative overflow-hidden py-16 lg:py-24">
      <img src={LP.appLeave} alt="" className="decor-mirror-rtl pointer-events-none absolute start-0 top-0 z-0 hidden w-[20%] lg:block" />
      <img src={LP.appSoda} alt="" className="decor-mirror-rtl pointer-events-none absolute start-0 top-[34%] z-0 hidden w-[17%] lg:block" />
      <img src={LP.appCup} alt="" className="pointer-events-none absolute bottom-0 right-0 z-0 hidden w-[14%] lg:block" />
      <div className="container-page relative z-10">
        <SectionHeading
          title={t("A Better Way to Run Your Café", "إدارة كافيهك بقت أسهل")}
          sub={t("CafeHub helps you spend less time managing operations and more time creating memorable customer experiences.", "مع CafeHub هتصرف وقت أقل في الإدارة، ووقت أكتر مع زباينك.")}
        />
        <ul className="mx-auto mt-12 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(({ icon: Icon, value, label }, i) => (
            <Reveal as="li" key={value} delay={i * 90} className="hover-lift flex items-center gap-4 rounded-2xl border border-sand/70 bg-card px-5 py-5 shadow-soft">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-chip text-secondary">
                <Icon className="size-7" aria-hidden />
              </span>
              <div>
                <p className="num text-2xl font-bold leading-none text-ink" dir="ltr">{value}</p>
                <p className="mt-2 text-sm leading-snug text-muted-foreground">{label}</p>
              </div>
            </Reveal>
          ))}
        </ul>
        <p className="mt-3 text-center text-xs text-muted-foreground">{t("Illustrative figures for presentation.", "الأرقام دي للتوضيح بس.")}</p>

        <div className="mt-14 grid items-center gap-10 lg:mt-20 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <Reveal variant="scale" className="relative mx-auto aspect-[1/0.95] w-full max-w-[560px]">
            <img src={LP.appPhones} alt={t("CafeHub guest menu and order status screens", "شاشة المنيو وحالة الطلب عند الزبون في CafeHub")} className="h-full w-full object-contain" loading="lazy" />
          </Reveal>
          <Reveal delay={120}>
            <h3 className="text-balance text-3xl font-bold leading-tight text-ink sm:text-4xl lg:text-[2.6rem]">
              {t("A Better Café Experience Starts Here", "قعدة أحلى في الكافيه بتبدأ من هنا")}
            </h3>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
              {t(
                "Guests explore your menu, discover favourites, order and pay — right from the phone browser. Staff can install CafeHub as an app on any device.",
                "الزبون يتفرج على المنيو ويطلب ويدفع من الموبايل على طول. وفريقك يقدر ينزّل CafeHub كتطبيق على أي جهاز.",
              )}
            </p>
            <ul className="mt-6 flex flex-wrap gap-3 text-sm font-semibold text-primary">
              <li className="inline-flex items-center gap-2 rounded-xl bg-chip px-3.5 py-2"><Globe className="size-4" />{t("No app download for guests", "الزبون مش محتاج ينزّل تطبيق")}</li>
              <li className="inline-flex items-center gap-2 rounded-xl bg-chip px-3.5 py-2"><MonitorSmartphone className="size-4" />{t("Installable for staff (PWA)", "فريقك يقدر ينزّله كتطبيق")}</li>
            </ul>
            <Button asChild variant="hero" size="lg" className="mt-8">
              <Link to="/t/$tableId" params={{ tableId: "tb_zamalek_4" }}>{t("Try the guest menu", "جرّب المنيو بنفسك")}</Link>
            </Button>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
