import { Link } from "@tanstack/react-router";
import { Bell, Globe2, Printer, RotateCcw, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Section } from "@/shared/components/layouts/PageHeader";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { useOwnerScope } from "../hooks/scope";
import { Button } from "@/shared/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Switch } from "@/shared/components/ui/switch";
import { useI18n } from "@/i18n";
import { demo } from "@/state/demo/store";
import { DEFAULT_CAFE_SETTINGS } from "@/state/demo/config";
import type { CafeSettings } from "@/state/demo/types";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { hasTenantPermission } from "@/backend/tenant/branch-context";
import { useTenantBranchesQuery, useTenantCafeProfileQuery, useTenantMeQuery } from "@/backend/query/use-api-queries";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { ApiError } from "@/backend/errors/api-error";

export function OwnerSettingsPage() {
  const isApi = resolveDomainSource("owner") === "api";
  if (isApi) return <ApiOwnerSettings />;
  return <DemoOwnerSettings />;
}

function ApiOwnerSettings() {
  const { t, lang } = useI18n();
  const slug = getActiveTenantSlug();
  const meQ = useTenantMeQuery(slug, true);
  const canReadBranches = hasTenantPermission(meQ.data, "branches.read");
  const canReadProfile = hasTenantPermission(meQ.data, "cafe-profile.manage");
  const profileQ = useTenantCafeProfileQuery(slug, canReadProfile);
  const branchesQ = useTenantBranchesQuery(slug, canReadBranches);
  const errMsg = !slug
    ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
    : profileQ.error instanceof ApiError
      ? profileQ.error.toUserMessage(lang)
      : branchesQ.error instanceof ApiError
        ? branchesQ.error.toUserMessage(lang)
        : null;
  const branches = branchesQ.data?.items ?? [];

  return (
    <>
      <PageHeader
        title={t("Café settings", "إعدادات المقهى")}
        description={t("Live workspace configuration and branch overview.", "إعدادات مساحة العمل المباشرة ونظرة عامة على الفروع.")}
        actions={
          <Button asChild variant="outline">
            <Link to="/owner/profile">{t("Café profile", "ملف المقهى")}</Link>
          </Button>
        }
      />
      <ApiStatusBanner
        isLoading={profileQ.isLoading || branchesQ.isLoading}
        errorMessage={errMsg}
        onRetry={() => void Promise.all([profileQ.refetch(), branchesQ.refetch()])}
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <Section
          icon={Globe2}
          title={t("Workspace summary", "ملخص مساحة العمل")}
          description={t("Synced from your café profile.", "محدّث من ملف مقهاك.")}
        >
          <div className="grid gap-2 text-sm sm:grid-cols-2">
            <ReadOnly label={t("Café name", "اسم المقهى")} value={profileQ.data?.cafeName ?? "—"} />
            <ReadOnly label={t("Tenant slug", "معرّف المقهى")} value={slug ?? "—"} />
            <ReadOnly label={t("Currency", "العملة")} value={t("Egyptian pound (EGP)", "الجنيه المصري (ج.م)")} />
            <ReadOnly label={t("Time zone", "المنطقة الزمنية")} value={t("Cairo (UTC+2)", "القاهرة (UTC+2)")} />
          </div>
        </Section>
        <Section
          icon={Printer}
          title={t("Branches & operations", "الفروع والتشغيل")}
          description={t("Manage branches, tables, and WiFi policies from their dedicated pages.", "أدر الفروع والطاولات وسياسات الواي فاي من صفحاتها المخصصة.")}
        >
          {branches.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("No branches configured yet.", "لا توجد فروع مهيأة بعد.")}</p>
          ) : (
            <div className="space-y-2">
              {branches.map((b) => (
                <div key={b.id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm">
                  <span className="min-w-0 flex-1 truncate font-medium">{b.name}</span>
                  <span className="text-xs text-muted-foreground">{String(b.lifecycleStatus ?? "Active")}</span>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm"><Link to="/owner/branches">{t("Manage branches", "إدارة الفروع")}</Link></Button>
            <Button asChild variant="outline" size="sm"><Link to="/owner/wifi">{t("WiFi settings", "إعدادات الواي فاي")}</Link></Button>
            <Button asChild variant="outline" size="sm"><Link to="/owner/subscription">{t("Subscription", "الاشتراك")}</Link></Button>
          </div>
        </Section>
      </div>
    </>
  );
}

function DemoOwnerSettings() {
  const { t, L } = useI18n();
  const { cafe, branches } = useOwnerScope();
  const s: CafeSettings = { ...DEFAULT_CAFE_SETTINGS, ...cafe.settings };
  const set = (patch: Partial<CafeSettings>) => { demo.updateCafeSettings(cafe.id, patch); toast.success(t("Setting saved", "تم حفظ الإعداد")); };
  return (
    <>
      <PageHeader title={t("Café settings", "إعدادات المقهى")} description={t("How your café runs day to day. Branding and contact details live in Café profile.", "طريقة تشغيل مقهاك يوميًا. الهوية وبيانات التواصل في ملف المقهى.")}
        actions={<Button asChild variant="outline"><Link to="/owner/profile">{t("Café profile", "ملف المقهى")}</Link></Button>} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Section icon={Printer} title={t("Receipts & printing", "الإيصالات والطباعة")} description={t("Digital receipts are always issued once a bill is fully paid.", "الإيصال الرقمي يصدر دائمًا عند سداد الفاتورة بالكامل.")} actions={<DemoTag />}>
          <Toggle label={t("Print a paper receipt automatically", "طباعة إيصال ورقي تلقائيًا")} hint={t("Sends the receipt to the branch printer when a bill is fully paid.", "يرسل الإيصال لطابعة الفرع عند السداد الكامل.")} checked={s.autoPrintReceipts} onChange={(v) => set({ autoPrintReceipts: v })} />
          <div className="mt-4 space-y-2">
            <p className="text-xs font-semibold text-muted-foreground">{t("Branch printers", "طابعات الفروع")}</p>
            {branches.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm">
                <span className="min-w-0 flex-1 truncate font-medium">{L(b.name)}</span>
                <span className="text-xs text-muted-foreground">{b.printer.connector === "windows" ? "Windows" : "Android"}</span>
                <Switch checked={b.printer.status === "online"} onCheckedChange={(v) => { demo.setPrinter(b.id, v ? "online" : "offline"); toast(v ? t("Printer online", "الطابعة متصلة") : t("Printer offline", "الطابعة غير متصلة")); }} aria-label={t(`Printer at ${L(b.name)} online`, `طابعة ${L(b.name)} متصلة`)} />
              </div>
            ))}
          </div>
        </Section>
        <Section icon={Globe2} title={t("Guest menu", "قائمة الضيوف")} description={t("Guests can always switch language on their phone.", "يمكن للضيف دائمًا تغيير اللغة من هاتفه.")}>
          <label className="flex items-center justify-between gap-4 text-sm">
            <span><span className="block font-semibold">{t("Default guest menu language", "لغة قائمة الضيوف الافتراضية")}</span><span className="text-xs text-muted-foreground">{t("Used the first time a guest scans a table QR.", "تُستخدم أول مرة يمسح فيها الضيف كود الطاولة.")}</span></span>
            <Select value={s.guestMenuLanguage} onValueChange={(v) => set({ guestMenuLanguage: v as "ar" | "en" })}>
              <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="ar">العربية</SelectItem><SelectItem value="en">English</SelectItem></SelectContent>
            </Select>
          </label>
          <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            <ReadOnly label={t("Currency", "العملة")} value={t("Egyptian pound (EGP)", "الجنيه المصري (ج.م)")} />
            <ReadOnly label={t("Time zone", "المنطقة الزمنية")} value={t("Cairo (UTC+2)", "القاهرة (UTC+2)")} />
          </div>
        </Section>
        <Section icon={Bell} title={t("Owner notifications", "إشعارات المالك")} description={t("Choose what reaches your notification bell.", "اختر ما يصل إلى جرس الإشعارات.")}>
          <div className="space-y-4">
            <Toggle label={t("New guest orders", "طلبات الضيوف الجديدة")} checked={s.notifyNewOrders} onChange={(v) => set({ notifyNewOrders: v })} />
            <Toggle label={t("Payment issues (failed or unconfirmed)", "مشكلات الدفع (فاشلة أو غير مؤكدة)")} checked={s.notifyPaymentIssues} onChange={(v) => set({ notifyPaymentIssues: v })} />
            <Toggle label={t("Low stock and expiry alerts", "تنبيهات نقص المخزون والصلاحية")} checked={s.notifyStockAlerts} onChange={(v) => set({ notifyStockAlerts: v })} />
            <Toggle label={t("Daily summary email", "ملخص يومي بالبريد")} hint={t("Simulated — no email is sent in this prototype.", "محاكاة — لا يُرسل بريد في هذا النموذج.")} checked={s.dailySummaryEmail} onChange={(v) => set({ dailySummaryEmail: v })} />
          </div>
        </Section>
        <Section icon={Settings2} title={t("Demo data", "البيانات التجريبية")} description={t("Everything in this prototype is sample data saved in this browser.", "كل شيء في هذا النموذج بيانات تجريبية محفوظة في هذا المتصفح.")}>
          <Button asChild variant="outline"><Link to="/demo"><RotateCcw />{t("Open demo hub to reset", "افتح مركز العرض لإعادة الضبط")}</Link></Button>
        </Section>
      </div>
    </>
  );
}

function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 text-sm">
      <span><span className="block font-semibold">{label}</span>{hint && <span className="text-xs text-muted-foreground">{hint}</span>}</span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}

function ReadOnly({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-muted/70 p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="font-semibold">{value}</p></div>;
}
