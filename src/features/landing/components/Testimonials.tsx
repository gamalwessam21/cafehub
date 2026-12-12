import { Star } from "lucide-react";
import { Reveal } from "@/shared/components/brand/Reveal";
import { useI18n } from "@/i18n";
import { SectionHeading } from "./SectionHeading";

export function Testimonials() {
  const { t } = useI18n();
  const items = [
    { name: t("Lina S.", "لينا س."), role: t("Café owner, Maadi", "صاحبة كافيه، المعادي"), quote: t("Orders, bills and stock went from scattered notebooks to one clear dashboard. We save hours every week.", "الطلبات والفواتير والمخزن بقوا في شاشة واحدة بدل الكراريس. بنوفّر ساعات كل أسبوع.") },
    { name: t("Hossam M.", "حسام م."), role: t("Operations manager, 3 branches", "مدير تشغيل، 3 فروع"), quote: t("Branch reports showed exactly which items and hours drive our sales. Paid WiFi alone pays for the plan.", "تقارير الفروع وضحت الأصناف والساعات اللي بتحرك المبيعات. الواي فاي المدفوع لوحده بيغطي الاشتراك.") },
    { name: t("Nada K.", "ندى ك."), role: t("Café owner, Alexandria", "صاحبة كافيه، إسكندرية"), quote: t("Guests love ordering with a scan, and my captains finally confirm every cash payment in one place.", "الضيوف بيحبوا الطلب بمسحة، والكباتن أخيرًا بيأكدوا كل دفعة نقدية في مكان واحد.") },
  ];
  return (
    <section className="bg-cream-gradient py-16 lg:py-24">
      <div className="container-page">
        <SectionHeading title={t("What Café Owners Say", "أصحاب الكافيهات بيقولوا إيه")} sub={t("Early partners share how CafeHub changed their daily routine.", "أول ناس اشتغلوا معانا بيحكوا CafeHub غيّر يومهم إزاي.")} />
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {items.map(({ name, role, quote }, i) => (
            <Reveal as="li" key={name} delay={i * 110} className="hover-lift flex flex-col rounded-2xl border border-sand/60 bg-card p-6 shadow-soft lg:p-7">
              <div className="flex gap-1 text-secondary" aria-label="5/5">
                {Array.from({ length: 5 }).map((_, k) => <Star key={k} className="size-4 fill-current" aria-hidden />)}
              </div>
              <blockquote className="mt-5 flex-1 text-[15px] leading-relaxed text-ink/85">“{quote}”</blockquote>
              <div className="mt-6 flex items-center gap-3">
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-primary font-bold text-primary-foreground">{name.charAt(0)}</span>
                <div>
                  <p className="text-sm font-bold text-ink">{name}</p>
                  <p className="text-xs text-muted-foreground">{role}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
