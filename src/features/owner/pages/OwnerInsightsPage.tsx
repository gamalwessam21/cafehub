import { useMemo, useState } from "react";
import { RefreshCw, Sparkles } from "lucide-react";
import { PageHeader } from "@/shared/components/layouts/PageHeader";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { InsightCard } from "../components/InsightCard";
import { useOwnerScope } from "../hooks/scope";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { Button } from "@/shared/components/ui/button";
import { useI18n } from "@/i18n";
import { computeInsights } from "@/state/demo/selectors";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { useTenantInsightsQuery } from "@/backend/query/use-api-queries";
import { ApiError } from "@/backend/errors/api-error";

export function OwnerInsightsPage() {
  const { t, money, pct, time, lang } = useI18n();
  const { data, cafe } = useOwnerScope();
  const isApi = resolveDomainSource("owner") === "api";
  const slug = getActiveTenantSlug();
  const insightsQ = useTenantInsightsQuery(slug, isApi);
  const [stamp, setStamp] = useState(Date.now());
  const [loading, setLoading] = useState(false);

  if (isApi) {
    const errMsg = !slug
      ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
      : insightsQ.error instanceof ApiError
        ? insightsQ.error.toUserMessage(lang)
        : insightsQ.isError
          ? t("Failed to load insights.", "تعذر تحميل الرؤى.")
          : null;
    const cards = insightsQ.data?.cards ?? [];
    return (
      <>
        <PageHeader title={t("Business insights", "رؤى الأعمال")} description={t("Live insights from CafeHub backend.", "رؤى مباشرة من خادم CafeHub.")} />
        <ApiStatusBanner isLoading={insightsQ.isLoading} errorMessage={errMsg} onRetry={() => void insightsQ.refetch()} />
        {!insightsQ.isLoading && !insightsQ.isError && cards.length === 0 ? (
          <EmptyState icon={Sparkles} title={t("No insights yet", "لا توجد رؤى بعد")} />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {cards.map((c, idx) => (
              <div key={idx} className="surface-card p-5 text-sm">
                <p className="font-bold">{c.title}</p>
                <p className="mt-1 text-muted-foreground">{c.recommendation}</p>
              </div>
            ))}
          </div>
        )}
      </>
    );
  }
  const insights = useMemo(() => computeInsights(data, cafe.id, { money, pct }), [data, cafe.id, money, pct, stamp]);
  const refresh = () => { setLoading(true); setTimeout(() => { setStamp(Date.now()); setLoading(false); }, 900); };
  return (
    <>
      <PageHeader eyebrow={<span className="inline-flex items-center gap-1.5"><Sparkles className="size-4" />{t("Business insights", "رؤى الأعمال")}</span>} title={t("What your data is telling you", "ماذا تقول بياناتك")}
        description={t("Each card shows what was observed, the evidence, why it matters and a suggested action. Insights are computed from your café's own orders, payments and stock.", "كل بطاقة توضح الملاحظة والدليل وأهميتها والإجراء المقترح، محسوبة من طلبات ومدفوعات ومخزون مقهاك.")}
        actions={<><DemoTag label={t("AI analysis simulated", "تحليل الذكاء الاصطناعي تجريبي")} /><Button variant="outline" onClick={refresh} disabled={loading}><RefreshCw className={loading ? "animate-spin" : ""} />{t("Refresh", "تحديث")}</Button></>} />
      <p className="mb-4 text-xs text-muted-foreground">{t("Last analysed", "آخر تحليل")} {time(new Date(stamp).toISOString())}</p>
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton-shimmer h-72 rounded-2xl" />)}</div>
      ) : insights.length === 0 ? (
        <EmptyState icon={Sparkles} title={t("Not enough data yet", "لا توجد بيانات كافية بعد")} description={t("Insights appear after a few days of orders.", "تظهر الرؤى بعد أيام قليلة من الطلبات.")} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{insights.map((i, k) => <InsightCard key={i.id} insight={i} delay={k * 70} />)}</div>
      )}
    </>
  );
}
