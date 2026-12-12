import { Check } from "lucide-react";
import { Reveal } from "@/shared/components/brand/Reveal";
import { useI18n } from "@/i18n";
import { LP } from "@/assets/lp";

export function OurStory() {
  const { t } = useI18n();
  const points = [
    t("Scan & browse", "امسح الكود واتفرج على المنيو"),
    t("Order with ease", "اطلب اللي نفسك فيه بسهولة"),
    t("Faster service", "الطلب يوصل أسرع"),
    t("Pay cash or online in one bill", "ادفع كاش أو أونلاين في نفس الفاتورة"),
  ];
  return (
    <section id="our-story" className="relative py-16 lg:py-24">
      <img src={LP.qrLeave} alt="" className="decor-mirror-rtl pointer-events-none absolute -top-6 end-0 z-0 hidden w-[9%] lg:block" />
      <img src={LP.qrCup} alt="" className="float-slow pointer-events-none absolute bottom-[4%] end-[6%] z-0 hidden w-[10%] lg:block" />
      <div className="container-page relative z-10 grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <Reveal variant="scale" className="relative aspect-[360/243] w-full overflow-hidden rounded-3xl rounded-se-[4.5rem] shadow-pop">
          <img src={LP.featuresQrOrder} alt={t("A table QR code next to a phone showing the CafeHub menu", "كود QR على الترابيزة وجنبه موبايل فاتح منيو CafeHub")} className="h-full w-full object-cover transition-transform duration-[1.6s] ease-[var(--ease-premium)] hover:scale-[1.03]" loading="lazy" />
        </Reveal>
        <Reveal delay={120}>
          <h2 className="text-balance text-3xl font-bold leading-tight text-ink sm:text-4xl lg:text-[2.75rem]">
            {t("Let Your Customers Order with a Scan", "خلّي زباينك يطلبوا بنفسهم")}
          </h2>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t(
              "Place a unique QR code on every table and let customers browse your menu, customize their orders, and pay directly from their phones.",
              "اعمل QR لكل ترابيزة، والزبون يفتح المنيو ويختار اللي عايزه ويدفع من موبايله.",
            )}
          </p>
          <ul className="mt-7 space-y-4">
            {points.map((p, i) => (
              <Reveal as="li" key={p} variant="soft" delay={200 + i * 80} className="flex items-center gap-3 text-base text-ink sm:text-lg">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-3.5" strokeWidth={3} aria-hidden />
                </span>
                {p}
              </Reveal>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
