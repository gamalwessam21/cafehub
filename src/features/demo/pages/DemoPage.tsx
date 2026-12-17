import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Boxes, ChefHat, ClipboardList, ConciergeBell, CreditCard, Languages, LayoutDashboard, PenLine, RotateCcw, Rocket, Smartphone, Wifi } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/shared/components/brand/Logo";
import { LanguageSwitch } from "@/shared/components/brand/LanguageSwitch";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { ROLE_META, roleHome } from "../components/DemoSwitcher";
import { ConfirmDialog } from "@/shared/components/ui/ConfirmDialog";
import { QrCode } from "@/shared/components/ui/QrCard";
import { tableUrl } from "@/shared/utils/table-url";
import { Button } from "@/shared/components/ui/button";
import { useI18n } from "@/i18n";
import { useData } from "@/state/demo/hooks";
import { demo } from "@/state/demo/store";
import { MAIN_CAFE } from "@/state/demo/seed";
import type { Role } from "@/state/demo/types";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { getActiveDataSourceMode } from "@/backend/config/data-source.config";

type Journey = { id: string; icon: typeof Rocket; en: string; ar: string; stepsEn: string[]; stepsAr: string[]; role: Role | null; to: string; params?: Record<string, string> };

const JOURNEYS: Journey[] = [
  { id: "A", icon: Rocket, en: "Café onboarding", ar: "انضمام مقهى جديد", stepsEn: ["Register & pay the subscription", "Super Admin approves", "Watch provisioning", "Sign in as the new owner"], stepsAr: ["سجّل وادفع الاشتراك", "مدير المنصة يعتمد", "تابع التجهيز", "ادخل كمالك جديد"], role: null, to: "/get-started" },
  { id: "B", icon: Smartphone, en: "Guest QR ordering", ar: "طلب الضيف عبر QR", stepsEn: ["Browse the table menu", "Customize & add items", "Send the order", "Track live status"], stepsAr: ["تصفح قائمة الطاولة", "خصص الأصناف وأضفها", "أرسل الطلب", "تابع الحالة مباشرة"], role: "guest", to: "/t/$tableId", params: { tableId: "tb_zamalek_4" } },
  { id: "C", icon: ConciergeBell, en: "Staff operations", ar: "تشغيل الفريق", stepsEn: ["Accept a new order", "Ticket goes to the station", "Mark items ready", "Hand over to the table"], stepsAr: ["اقبل طلبًا جديدًا", "التذكرة تصل للمحطة", "جهّز الأصناف", "سلّم للطاولة"], role: "captain", to: "/staff" },
  { id: "D", icon: CreditCard, en: "Cash, Online & Hybrid bills", ar: "فواتير نقدي وأونلاين ومختلط", stepsEn: ["Open a bill", "Record part in cash", "Pay the rest online", "Receipt issued once fully paid"], stepsAr: ["افتح فاتورة", "سجل جزءًا نقدًا", "ادفع الباقي أونلاين", "الإيصال بعد السداد الكامل"], role: "captain", to: "/staff/bills" },
  { id: "E", icon: Wifi, en: "Paid WiFi token", ar: "كود واي فاي مدفوع", stepsEn: ["Add a WiFi package to the order", "Pay the bill", "Unique token on the receipt", "Staff can look it up"], stepsAr: ["أضف باقة واي فاي للطلب", "ادفع الفاتورة", "كود فريد على الإيصال", "الموظف يمكنه البحث عنه"], role: "guest", to: "/t/$tableId", params: { tableId: "tb_zamalek_2" } },
  { id: "F", icon: ClipboardList, en: "Captain-assisted order", ar: "طلب بمساعدة الكابتن", stepsEn: ["Pick the table", "Enter the guest's name", "Add items", "Same flow as QR orders"], stepsAr: ["اختر الطاولة", "أدخل اسم الضيف", "أضف الأصناف", "نفس مسار طلبات QR"], role: "captain", to: "/staff/new-order" },
  { id: "G", icon: PenLine, en: "Menu edit → guest menu", ar: "تعديل القائمة ← قائمة الضيف", stepsEn: ["Change a price or availability", "Open the guest menu", "See the change instantly", "Past orders keep old prices"], stepsAr: ["غيّر سعرًا أو إتاحة", "افتح قائمة الضيف", "شاهد التغيير فورًا", "الطلبات السابقة تحتفظ بسعرها"], role: "owner", to: "/owner/menu" },
  { id: "H", icon: Boxes, en: "Inventory receive, waste & alerts", ar: "استلام وهدر وتنبيهات المخزون", stepsEn: ["Receive a batch with expiry", "Record waste", "Low-stock alert appears", "Dashboard reflects it"], stepsAr: ["استلم دفعة بتاريخ انتهاء", "سجل هدرًا", "يظهر تنبيه نقص", "تنعكس في اللوحة"], role: "owner", to: "/owner/inventory" },
  { id: "I", icon: LayoutDashboard, en: "Dashboard updates", ar: "تحديث لوحة التحكم", stepsEn: ["Place & pay an order", "Open the owner dashboard", "Sales, payments & status update"], stepsAr: ["أرسل وادفع طلبًا", "افتح لوحة المالك", "تتحدث المبيعات والمدفوعات والحالات"], role: "owner", to: "/owner" },
  { id: "J", icon: Languages, en: "Arabic / English & mobile", ar: "عربي / إنجليزي وموبايل", stepsEn: ["Switch language anywhere", "Layout mirrors right-to-left", "Resize to phone width"], stepsAr: ["بدّل اللغة من أي مكان", "يتحول الاتجاه من اليمين لليسار", "صغّر الشاشة لعرض الموبايل"], role: null, to: "/" },
  { id: "K", icon: ChefHat, en: "Barista / kitchen station", ar: "محطة الباريستا / المطبخ", stepsEn: ["Filter by bar or kitchen", "Tap lines through preparing → ready", "Simulate a disconnect"], stepsAr: ["فلتر البار أو المطبخ", "حدّث الأصناف من التحضير للجاهز", "حاكِ انقطاع الاتصال"], role: "barista", to: "/staff/kitchen" },
];

export function DemoPage() {
  const { t, L } = useI18n();
  if (getActiveDataSourceMode() === "api") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-hero px-4">
        <div className="surface-card w-full max-w-md p-8 text-center">
          <Logo className="justify-center" />
          <h1 className="mt-6 text-2xl font-bold text-ink">{t("CafeHub SaaS Platform", "منصة CafeHub")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t(
              "Demo mode is disabled in production. Sign in to your workspace or register a new café.",
              "وضع العرض التجريبي معطّل في الإنتاج. سجّل الدخول إلى مساحة عملك أو سجّل مقهى جديدًا.",
            )}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild variant="hero"><Link to="/login">{t("Sign in", "تسجيل الدخول")}</Link></Button>
            <Button asChild variant="outline"><Link to="/get-started">{t("Create café account", "إنشاء حساب مقهى")}</Link></Button>
          </div>
        </div>
      </div>
    );
  }
  const hydrated = useHydrated();
  const data = useData();
  const nav = useNavigate();
  const [resetOpen, setResetOpen] = useState(false);
  const go = (role: Role | null, to: string, params?: Record<string, string>) => {
    if (role) demo.setRole(role, { cafeId: MAIN_CAFE, branchId: "br_zamalek" });
    nav({ to, params } as never);
  };
  const tables = data.tables.filter((x) => x.branchId === "br_zamalek").slice(0, 6);
  if (!hydrated) return null;
  return (
    <div className="min-h-screen bg-cream-gradient">
      <header className="container-page flex items-center justify-between py-5"><Logo /><div className="flex items-center gap-2"><LanguageSwitch /><Button variant="outline" size="sm" onClick={() => setResetOpen(true)}><RotateCcw />{t("Reset demo", "إعادة ضبط العرض")}</Button></div></header>
      <main className="container-page pb-20">
        <section className="hero-enter rounded-[2rem] bg-espresso-gradient p-8 text-on-dark sm:p-12">
          <DemoTag label={t("Prototype · simulated data", "نموذج أولي · بيانات تجريبية")} />
          <h1 className="mt-4 max-w-2xl text-balance text-3xl font-bold sm:text-5xl">{t("Explore CafeHub from every seat in the café", "استكشف CafeHub من كل زاوية في المقهى")}</h1>
          <p className="mt-3 max-w-xl text-on-dark/75">{t("Jump into any role or follow a guided journey. Everything is saved in this browser — reset any time.", "ادخل بأي دور أو اتبع رحلة إرشادية. كل شيء محفوظ في هذا المتصفح — يمكنك إعادة الضبط في أي وقت.")}</p>
        </section>

        <h2 className="mb-4 mt-12 text-2xl font-bold">{t("Enter as", "ادخل بصفة")}</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {(Object.keys(ROLE_META) as Role[]).map((r, i) => {
            const m = ROLE_META[r];
            const dest = roleHome(r);
            return (
              <li key={r} className="row-in" style={{ animationDelay: `${i * 60}ms` }}>
                <button onClick={() => { go(r, dest.to, dest.params); toast.success(t(`Now viewing as ${m.en}`, `تعرض الآن كـ ${m.ar}`)); }} className="hover-lift surface-card flex h-full w-full flex-col p-5 text-start">
                  <span className="grid size-11 place-items-center rounded-xl bg-chip text-primary"><m.icon className="size-5" /></span>
                  <p className="mt-4 font-bold">{t(m.en, m.ar)}</p>
                  <p className="mt-1 flex-1 text-sm text-muted-foreground">{t(m.descEn, m.descAr)}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-secondary">{t("Open", "افتح")}<ArrowRight className="size-4 flip-rtl" /></span>
                </button>
              </li>
            );
          })}
        </ul>

        <h2 className="mb-4 mt-12 text-2xl font-bold">{t("Guided journeys", "رحلات إرشادية")}</h2>
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {JOURNEYS.map((j, i) => (
            <li key={j.id} className="row-in surface-card flex flex-col p-5" style={{ animationDelay: `${i * 40}ms` }}>
              <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-primary text-sand"><j.icon className="size-5" /></span><div><p className="text-xs font-bold text-secondary">{t("Journey", "رحلة")} {j.id}</p><p className="font-bold">{t(j.en, j.ar)}</p></div></div>
              <ol className="mt-4 flex-1 space-y-1.5 text-sm text-muted-foreground">{(t("en", "ar") === "en" ? j.stepsEn : j.stepsAr).map((s, k) => <li key={k} className="flex gap-2"><span className="num font-bold text-foreground">{k + 1}.</span>{s}</li>)}</ol>
              <Button className="mt-4 w-full" variant="cream" onClick={() => go(j.role, j.to, j.params)}>{t("Start", "ابدأ")}<ArrowRight className="flip-rtl" /></Button>
            </li>
          ))}
        </ul>

        <h2 className="mb-1 mt-12 text-2xl font-bold">{t("Table QR simulator", "محاكي QR الطاولات")}</h2>
        <p className="mb-4 text-sm text-muted-foreground">{t("Scan with your phone (same network) or tap to open as a guest.", "امسح بهاتفك أو اضغط للفتح كضيف.")} · {L(data.branches.find((b) => b.id === "br_zamalek")?.name)}</p>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {tables.map((tb) => (
            <li key={tb.id}>
              <Link to="/t/$tableId" params={{ tableId: tb.id }} search={{ v: tb.qrToken }} onClick={() => demo.setRole("guest", { cafeId: MAIN_CAFE, branchId: "br_zamalek" })} className="hover-lift surface-card flex flex-col items-center gap-2 p-4">
                <QrCode value={tableUrl(tb)} size={96} className="p-1.5 shadow-none ring-0" />
                <span className="font-bold">{t("Table", "طاولة")} {tb.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <ConfirmDialog open={resetOpen} onOpenChange={setResetOpen} destructive title={t("Reset all demo data?", "إعادة ضبط كل بيانات العرض؟")} description={t("Orders, edits and onboarding requests made in this browser will be replaced with the original sample data.", "سيتم استبدال الطلبات والتعديلات وطلبات الانضمام في هذا المتصفح بالبيانات الأصلية.")} confirmLabel={t("Reset", "إعادة الضبط")} onConfirm={() => { demo.reset(); toast.success(t("Demo data reset", "تمت إعادة ضبط البيانات")); }} />
    </div>
  );
}
