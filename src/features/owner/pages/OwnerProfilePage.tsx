import { useState } from "react";
import { toast } from "sonner";
import { PageHeader, Section } from "@/shared/components/layouts/PageHeader";
import { Field } from "@/shared/components/ui/Field";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { useOwnerScope } from "../hooks/scope";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { useI18n } from "@/i18n";
import { demo } from "@/state/demo/store";
import { DEMO } from "@/state/demo/config";
import type { Cafe } from "@/state/demo/types";
import { cn } from "@/shared/utils/cn";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { useTenantCafeProfileQuery } from "@/backend/query/use-api-queries";
import { ApiError } from "@/backend/errors/api-error";

export function OwnerProfilePage() {
  const { t, L, money, date, lang } = useI18n();
  const { cafe, tenant } = useOwnerScope();
  const isApi = resolveDomainSource("owner") === "api";
  const slug = getActiveTenantSlug();
  const profileQ = useTenantCafeProfileQuery(slug, isApi);
  const [c, setC] = useState<Cafe>(cafe);
  const [err, setErr] = useState<Record<string, string>>({});

  if (isApi) {
    const errMsg = !slug
      ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
      : profileQ.error instanceof ApiError
        ? profileQ.error.toUserMessage(lang)
        : profileQ.isError
          ? t("Failed to load café profile.", "تعذر تحميل ملف المقهى.")
          : null;
    const prof = profileQ.data;
    return (
      <>
        <PageHeader title={t("Café profile", "ملف المقهى")} description={t("Live café profile from CafeHub backend.", "ملف المقهى المباشر من خادم CafeHub.")} />
        <ApiStatusBanner isLoading={profileQ.isLoading} errorMessage={errMsg} onRetry={() => void profileQ.refetch()} />
        {prof && (
          <Section title={prof.cafeName}>
            <div className="space-y-2 text-sm">
              {prof.contactEmail && <p><span className="text-muted-foreground">{t("Support email", "بريد الدعم")}:</span> <b dir="ltr">{prof.contactEmail}</b></p>}
              {prof.contactPhone && <p><span className="text-muted-foreground">{t("Phone", "الهاتف")}:</span> <b dir="ltr">{prof.contactPhone}</b></p>}
            </div>
          </Section>
        )}
      </>
    );
  }
  if (c.id !== cafe.id) setC(cafe);
  const plan = DEMO.plans.find((p) => p.id === tenant?.planId);
  const set = (patch: Partial<Cafe>) => setC((x) => ({ ...x, ...patch }));
  const save = () => {
    const e: Record<string, string> = {};
    if (!c.name.en.trim() || !c.name.ar.trim()) e.name = t("Both names are required.", "الاسمان مطلوبان.");
    if (c.email && !/^\S+@\S+\.\S+$/.test(c.email)) e.email = t("Enter a valid email.", "أدخل بريدًا صحيحًا.");
    if (c.googleReviewUrl && !/^https?:\/\//.test(c.googleReviewUrl)) e.review = t("Link must start with https://", "الرابط يجب أن يبدأ بـ https://");
    setErr(e);
    if (Object.keys(e).length) return;
    demo.updateCafe(cafe.id, c);
    toast.success(t("Café profile saved", "تم حفظ ملف المقهى"));
  };
  return (
    <>
      <PageHeader title={t("Café profile", "ملف المقهى")} description={t("Shown to guests on the menu, receipts and review prompt.", "يظهر للضيوف في القائمة والإيصالات وطلب التقييم.")} actions={<Button onClick={save}>{t("Save changes", "حفظ التغييرات")}</Button>} />
      <div className="grid gap-6 xl:grid-cols-3">
        <Section className="xl:col-span-2" title={t("Brand & contact", "الهوية والتواصل")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("Café name (English)", "اسم المقهى (إنجليزي)")} required error={err.name}><Input dir="ltr" value={c.name.en} onChange={(e) => set({ name: { ...c.name, en: e.target.value } })} /></Field>
            <Field label={t("Café name (Arabic)", "اسم المقهى (عربي)")} required><Input dir="rtl" value={c.name.ar} onChange={(e) => set({ name: { ...c.name, ar: e.target.value } })} /></Field>
            <Field label={t("Tagline (English)", "الشعار (إنجليزي)")}><Input dir="ltr" value={c.tagline.en} onChange={(e) => set({ tagline: { ...c.tagline, en: e.target.value } })} /></Field>
            <Field label={t("Tagline (Arabic)", "الشعار (عربي)")}><Input dir="rtl" value={c.tagline.ar} onChange={(e) => set({ tagline: { ...c.tagline, ar: e.target.value } })} /></Field>
            <Field label={t("About (English)", "نبذة (إنجليزي)")}><Textarea dir="ltr" rows={3} value={c.description.en} onChange={(e) => set({ description: { ...c.description, en: e.target.value } })} /></Field>
            <Field label={t("About (Arabic)", "نبذة (عربي)")}><Textarea dir="rtl" rows={3} value={c.description.ar} onChange={(e) => set({ description: { ...c.description, ar: e.target.value } })} /></Field>
            <Field label={t("Phone", "الهاتف")}><Input dir="ltr" value={c.phone} onChange={(e) => set({ phone: e.target.value })} /></Field>
            <Field label={t("Email", "البريد")} error={err.email}><Input dir="ltr" type="email" value={c.email} onChange={(e) => set({ email: e.target.value })} /></Field>
            <Field label="Instagram"><Input dir="ltr" value={c.instagram} onChange={(e) => set({ instagram: e.target.value })} /></Field>
            <Field label={t("Google review link", "رابط تقييم جوجل")} error={err.review} hint={t("Guests see it after their receipt.", "يظهر للضيف بعد الإيصال.")}><Input dir="ltr" value={c.googleReviewUrl} onChange={(e) => set({ googleReviewUrl: e.target.value })} /></Field>
            <Field label={t("Receipt footer (English)", "تذييل الإيصال (إنجليزي)")}><Input dir="ltr" value={c.receiptFooter.en} onChange={(e) => set({ receiptFooter: { ...c.receiptFooter, en: e.target.value } })} /></Field>
            <Field label={t("Receipt footer (Arabic)", "تذييل الإيصال (عربي)")}><Input dir="rtl" value={c.receiptFooter.ar} onChange={(e) => set({ receiptFooter: { ...c.receiptFooter, ar: e.target.value } })} /></Field>
          </div>
          <div className="mt-5">
            <p className="mb-2 text-sm font-semibold">{t("Guest menu accent", "لون قائمة الضيف")}</p>
            <div className="flex gap-3">
              {(["espresso", "coffee", "sage"] as const).map((col) => (
                <button key={col} onClick={() => set({ brandColor: col })} aria-pressed={c.brandColor === col} className={cn("press flex items-center gap-2 rounded-xl border px-3 py-2 text-sm", c.brandColor === col && "ring-2 ring-secondary")}>
                  <span className={cn("size-5 rounded-full", col === "espresso" ? "bg-primary" : col === "coffee" ? "bg-secondary" : "bg-sage")} />{col === "espresso" ? t("Espresso", "إسبريسو") : col === "coffee" ? t("Coffee", "قهوة") : t("Sage", "مريمية")}
                </button>
              ))}
            </div>
          </div>
        </Section>
        <Section title={t("Subscription", "الاشتراك")}>
          {tenant && plan ? (
            <div className="space-y-3 text-sm">
              <div className="rounded-xl bg-espresso-gradient p-4 text-on-dark"><p className="text-xs opacity-70">{t("Current plan", "الخطة الحالية")}</p><p className="text-xl font-bold">{L(plan.name)}</p><p className="num text-xs opacity-80">{tenant.billing === "yearly" ? t("Billed yearly", "سنوي") : t("Billed monthly", "شهري")}</p></div>
              <div className="flex justify-between"><span className="text-muted-foreground">{t("Status", "الحالة")}</span><StatusBadge status={tenant.subscriptionStatus} /></div>
              <div className="flex justify-between"><span className="text-muted-foreground">{t("Renews", "التجديد")}</span><span>{date(tenant.renewsAt)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">{t("Last payment", "آخر دفعة")}</span><span className="num">{money(tenant.payments.at(-1)?.amount ?? 0)}</span></div>
              <p className="pt-2 text-xs text-muted-foreground">{t("Plan changes are handled by CafeHub support in this prototype.", "تغيير الخطة يتم عبر دعم CafeHub في هذا النموذج.")}</p>
              <Button variant="outline" className="w-full" onClick={() => toast(t("Support request sent (demo)", "تم إرسال طلب الدعم (تجريبي)"))}>{t("Contact support", "تواصل مع الدعم")}</Button>
            </div>
          ) : <p className="text-sm text-muted-foreground">—</p>}
        </Section>
      </div>
    </>
  );
}
