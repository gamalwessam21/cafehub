import { Plus } from "lucide-react";
import * as Accordion from "@radix-ui/react-accordion";
import { Reveal } from "@/shared/components/brand/Reveal";
import { useI18n } from "@/i18n";
import { LP } from "@/assets/lp";
import { SectionHeading } from "./SectionHeading";

export function Faq() {
  const { t } = useI18n();
  const faqs = [
    { q: t("How long does it take to set up CafeHub?", "تجهيز CafeHub بياخد قد إيه؟"), a: t("Register, choose a plan and pay. Our team reviews your café, then your workspace is prepared automatically. Add your menu, tables and staff and you're ready.", "سجّل واختار باقتك وادفع. فريقنا يراجع بيانات الكافيه، وبعدها حسابك بيتجهز لوحده. ضيف المنيو والترابيزات والفريق وتبدأ على طول.") },
    { q: t("Do my customers need to download an app?", "زبايني محتاجين ينزّلوا تطبيق؟"), a: t("No. Guests scan the QR on their table and order straight from the phone browser — no account or login.", "لأ. الزبون يمسح الكود اللي على الترابيزة ويطلب من الموبايل على طول، من غير حساب ولا تسجيل.") },
    { q: t("Can I manage more than one branch?", "أقدر أدير أكتر من فرع؟"), a: t("Yes. Add branches, assign staff and control menu availability per branch, all from one owner dashboard.", "أيوه. ضيف فروعك ووزّع فريقك وحدد المتاح من المنيو في كل فرع، كله من شاشة واحدة.") },
    { q: t("How do guests pay?", "الزبون بيدفع إزاي؟"), a: t("Cash or online. A bill can mix both — CafeHub marks it as Hybrid and keeps paid and remaining amounts reconciled.", "كاش أو أونلاين. ويقدر يدفع جزء كاش وجزء أونلاين في نفس الفاتورة، وCafeHub بيحسب المدفوع والباقي.") },
    { q: t("How does paid WiFi work?", "الواي فاي المدفوع بيشتغل إزاي؟"), a: t("Guests add a WiFi package to their basket. Once the bill is fully paid they receive one unique access token on the receipt.", "الزبون يضيف باقة واي فاي للطلب، ولما الفاتورة تتدفع كلها بياخد كود دخول خاص بيه على الإيصال.") },
    { q: t("Is my data safe?", "بياناتي في أمان؟"), a: t("Each café is an isolated tenant with its own database. Only you and the staff you authorise can access it.", "كل كافيه ليه بياناته لوحده. محدش يقدر يشوفها غيرك وغير الفريق اللي انت تسمحله.") },
  ];
  return (
    <section id="faq" className="relative overflow-hidden py-16 lg:py-24">
      <img src={LP.faqFaq} alt="" className="pointer-events-none absolute -start-4 top-6 hidden w-[12%] lg:block" />
      <div className="container-page relative z-10">
        <SectionHeading title={t("Frequently Asked Questions", "أسئلة بتتكرر")} />
        <Accordion.Root type="multiple" className="mx-auto mt-12 grid max-w-6xl items-start gap-5 md:grid-cols-2 md:gap-x-8">
          {faqs.map(({ q, a }, i) => (
            <Reveal key={q} variant="soft" delay={(i % 2) * 90}>
              <Accordion.Item value={`q${i}`} className="group rounded-2xl border border-sand/70 bg-card shadow-soft transition-shadow data-[state=open]:shadow-pop">
                <Accordion.Header>
                  <Accordion.Trigger className="flex w-full cursor-pointer items-center justify-between gap-5 px-6 py-5 text-start text-base font-semibold text-ink">
                    {q}
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-chip text-secondary transition-transform duration-300 group-data-[state=open]:rotate-45">
                      <Plus className="size-[18px]" aria-hidden />
                    </span>
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                  <p className="px-6 pb-5 text-[15px] leading-[1.75] text-muted-foreground">{a}</p>
                </Accordion.Content>
              </Accordion.Item>
            </Reveal>
          ))}
        </Accordion.Root>
      </div>
    </section>
  );
}
