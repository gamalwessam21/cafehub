import { BarChart3, BookOpen, Boxes, QrCode, ReceiptText, ShoppingBag, UserRound, Wifi } from "lucide-react";
import { Reveal } from "@/shared/components/brand/Reveal";
import { useI18n } from "@/i18n";
import { LP } from "@/assets/lp";
import { SectionHeading } from "./SectionHeading";

export function Features() {
  const { t } = useI18n();
  const features = [
    { icon: QrCode, title: t("QR Table Ordering", "الطلب بالـQR"), text: t("Guests scan, browse and order from their table — no app, no login.", "الزبون يمسح الكود ويطلب من ترابيزته، من غير تطبيق ولا تسجيل.") },
    { icon: Wifi, title: t("Paid WiFi Billing", "واي فاي مدفوع"), text: t("Sell WiFi packages in the same bill with one unique token each.", "بيع باقات الواي فاي في نفس الفاتورة، وكل باقة ليها كود خاص بيها.") },
    { icon: BookOpen, title: t("Menu Management", "المنيو بتاعك"), text: t("Sizes, add-ons, prices and per-branch availability in real time.", "الأحجام والإضافات والأسعار، وتحدد إيه المتاح في كل فرع في ساعتها.") },
    { icon: UserRound, title: t("Staff & Stations", "الفريق وأماكن التحضير"), text: t("Captains, baristas and kitchen each see exactly what they need.", "الكابتن والباريستا والمطبخ، كل واحد بيشوف شغله بس.") },
    { icon: ShoppingBag, title: t("Order Operations", "متابعة الطلبات"), text: t("Accept, prepare and serve from one live order feed.", "اقبل الطلب وحضّره وقدّمه من شاشة واحدة.") },
    { icon: ReceiptText, title: t("Cash, Online & Hybrid", "كاش وأونلاين أو الاتنين"), text: t("Every payment reconciled, with digital and printed receipts.", "كل جنيه متسجل ومظبوط، وفيه إيصال على الموبايل أو مطبوع.") },
    { icon: Boxes, title: t("Smart Inventory", "مخزن منظم"), text: t("Receiving, waste and expiry alerts per branch and batch.", "تسجّل الوارد والهالك، ويقولك قبل ما حاجة تخلص أو تقرب تبوظ.") },
    { icon: BarChart3, title: t("Reports & AI Insights", "تقارير ونصايح ذكية"), text: t("Clear dashboards and evidence-based recommendations.", "أرقام واضحة ونصايح مبنية على شغلك الحقيقي.") },
  ];
  return (
    <section id="features" className="relative py-20 lg:py-28">
      <img src={LP.featuresFeaturesmuffin} alt="" className="float-slower pointer-events-none absolute end-[1%] top-[2%] z-0 hidden w-[13%] lg:block" />
      <div className="container-page relative z-10">
        <SectionHeading
          title={t("Everything You Need to Run Your Cafe in One Place", "كل اللي محتاجه لكافيهك في مكان واحد")}
          sub={t("From the table QR to the end-of-day report, CafeHub brings your daily operations together in one simple platform.", "من QR الترابيزة لحد حساب آخر اليوم، CafeHub بيجمع شغلك كله في مكان واحد وسهل.")}
        />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-6">
          {features.map(({ icon: Icon, title, text }, i) => (
            <Reveal as="li" key={title} delay={(i % 4) * 90} className="hover-lift flex items-start gap-4 rounded-2xl border border-sand/70 bg-card p-5 shadow-soft xl:p-6">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-chip text-secondary">
                <Icon className="size-6" aria-hidden />
              </span>
              <div>
                <h3 className="text-[17px] font-bold leading-snug text-ink">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
