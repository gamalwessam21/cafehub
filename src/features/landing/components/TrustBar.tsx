import { Coffee, Headset, ShieldCheck, Users } from "lucide-react";
import { Reveal } from "@/shared/components/brand/Reveal";
import { useI18n } from "@/i18n";

export function TrustBar() {
  const { t } = useI18n();
  const items = [
    { icon: Coffee, title: t("Easy Setup", "تجهيز سهل"), text: t("Live in days, not months", "تشتغل في كام يوم") },
    { icon: Users, title: t("Built for Egypt", "معمول لمصر"), text: t("Arabic & English, EGP billing", "عربي وإنجليزي، والحساب بالجنيه") },
    { icon: ShieldCheck, title: t("Secure & isolated", "بياناتك في أمان"), text: t("Each café has its own data", "كل كافيه بياناته لوحده") },
    { icon: Headset, title: t("Real support", "دعم بجد"), text: t("Onboarding by our team", "فريقنا بيساعدك تبدأ") },
  ];
  return (
    <section aria-label={t("Highlights", "أهم المميزات")} className="bg-tint">
      <ul className="container-page grid grid-cols-1 gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4 lg:py-9">
        {items.map(({ icon: Icon, title, text }, i) => (
          <Reveal as="li" key={title} variant="soft" delay={i * 90} className="flex items-center gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-card text-primary shadow-card">
              <Icon className="size-6" aria-hidden />
            </span>
            <div>
              <p className="text-lg font-bold leading-tight text-ink">{title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
