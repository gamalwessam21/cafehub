import { useState } from "react";
import { toast } from "sonner";
import { PageHeader, Section } from "@/shared/components/layouts/PageHeader";
import { Field } from "@/shared/components/ui/Field";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Switch } from "@/shared/components/ui/switch";
import { useI18n } from "@/i18n";
import { useData } from "@/state/demo/hooks";
import { demo } from "@/state/demo/store";
import { DEMO } from "@/state/demo/config";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { useAdminMeQuery } from "@/backend/query/use-api-queries";
import { ApiError } from "@/backend/errors/api-error";

export function AdminSettingsPage() {
  const { t, L, money, lang } = useI18n();
  const data = useData();
  const isApi = resolveDomainSource("admin") === "api";
  const meQ = useAdminMeQuery(isApi);
  const [email, setEmail] = useState(data.platform.supportEmail);
  const [err, setErr] = useState("");

  if (isApi) {
    const errMsg = meQ.error instanceof ApiError ? meQ.error.toUserMessage(lang) : meQ.isError ? t("Failed to load admin profile.", "تعذر تحميل حساب المدير.") : null;
    return (
      <>
        <PageHeader title={t("Platform settings", "إعدادات المنصة")} />
        <ApiStatusBanner isLoading={meQ.isLoading} errorMessage={errMsg} onRetry={() => void meQ.refetch()} />
        {meQ.data && (
          <Section title={t("Authenticated admin", "حساب المدير الحالي")}>
            <p className="text-sm font-medium" dir="ltr">{meQ.data.email}</p>
          </Section>
        )}
      </>
    );
  }
  return (
    <>
      <PageHeader title={t("Platform settings", "إعدادات المنصة")} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Section title={t("Operations", "التشغيل")}>
          <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(email)) { setErr(t("Enter a valid email.", "أدخل بريدًا صحيحًا.")); return; } demo.updatePlatform({ supportEmail: email }); toast.success(t("Settings saved", "تم حفظ الإعدادات")); }}>
            <Field label={t("Support email", "بريد الدعم")} error={err}><Input dir="ltr" value={email} onChange={(e) => { setEmail(e.target.value); setErr(""); }} /></Field>
            <label className="flex items-center justify-between gap-4 rounded-xl border p-4"><span><span className="block text-sm font-semibold">{t("Queue provisioning on approval", "إضافة للتجهيز عند الاعتماد")}</span><span className="text-xs text-muted-foreground">{t("Approved requests go straight to the provisioning queue.", "الطلبات المعتمدة تذهب مباشرة لقائمة التجهيز.")}</span></span><Switch checked={data.platform.autoQueueProvisioning} onCheckedChange={(v) => demo.updatePlatform({ autoQueueProvisioning: v })} /></label>
            <label className="flex items-center justify-between gap-4 rounded-xl border p-4"><span><span className="block text-sm font-semibold">{t("Maintenance banner", "شريط الصيانة")}</span><span className="text-xs text-muted-foreground">{t("Shows a notice in café workspaces.", "يعرض تنبيهًا في مساحات المقاهي.")}</span></span><Switch checked={data.platform.maintenanceBanner} onCheckedChange={(v) => demo.updatePlatform({ maintenanceBanner: v })} /></label>
            <Button type="submit">{t("Save", "حفظ")}</Button>
          </form>
        </Section>
        <Section title={t("Demo configuration", "إعدادات العرض")} actions={<DemoTag />} description={t("Prototype assumptions — not approved business decisions (PRD TBD register).", "افتراضات للعرض — وليست قرارات معتمدة (سجل القرارات المفتوحة).")}>
          <ul className="space-y-2 text-sm">
            {DEMO.plans.map((p) => <li key={p.id} className="flex justify-between rounded-xl bg-muted px-4 py-2.5"><span>{L(p.name)}</span><span className="num">{money(p.monthlyPrice)}/{t("mo", "شهر")}</span></li>)}
            <li className="flex justify-between rounded-xl bg-muted px-4 py-2.5"><span>{t("Yearly discount", "خصم السنوي")}</span><span className="num">{DEMO.yearlyDiscount * 100}%</span></li>
            <li className="flex justify-between rounded-xl bg-muted px-4 py-2.5"><span>{t("Near-expiry alert window", "نافذة تنبيه الصلاحية")}</span><span className="num">{DEMO.nearExpiryDays} {t("days", "أيام")}</span></li>
            <li className="flex justify-between rounded-xl bg-muted px-4 py-2.5"><span>{t("Attendance QR", "QR الحضور")}</span><span>{L(DEMO.attendanceQrValidity)}</span></li>
            <li className="rounded-xl bg-muted px-4 py-2.5">{L(DEMO.refundNote)}</li>
          </ul>
        </Section>
      </div>
    </>
  );
}
