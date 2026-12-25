import { useMemo, useState } from "react";
import { RefreshCw, Sparkles } from "lucide-react";
import { PageHeader } from "@/shared/components/layouts/PageHeader";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { InsightCard } from "../components/InsightCard";
import { ApiInsightCard } from "../components/ApiInsightCard";
import { BranchFilter } from "../components/BranchFilter";
import { RangeTabs } from "../components/RangeTabs";
import { useOwnerScope, useRange } from "../hooks/scope";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { Button } from "@/shared/components/ui/button";
import { useI18n } from "@/i18n";
import { computeInsights } from "@/state/demo/selectors";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { hasTenantPermission, resolveOptionalBranchId, toApiDateRange, useSelectedBranchFilter } from "@/backend/tenant/branch-context";
import { useTenantBranchesQuery, useTenantCafeProfileQuery, useTenantInsightsQuery, useTenantMeQuery } from "@/backend/query/use-api-queries";
import { ApiError } from "@/backend/errors/api-error";

export function OwnerInsightsPage() {
  const isApi = resolveDomainSource("owner") === "api";
  if (isApi) return <ApiOwnerInsights />;
  return <DemoOwnerInsights />;
}

function ApiOwnerInsights() {
  const { t, time, lang } = useI18n();
  const slug = getActiveTenantSlug();
  const { key, setKey, range, custom, setCustom } = useRange("7d", "owner-insights-range");
  const [branchFilter] = useSelectedBranchFilter(slug);
  const meQ = useTenantMeQuery(slug, true);
  const canReadBranches = hasTenantPermission(meQ.data, "branches.read");
  const canReadProfile = hasTenantPermission(meQ.data, "cafe-profile.manage");
  const branchesQ = useTenantBranchesQuery(slug, canReadBranches);
  const profileQ = useTenantCafeProfileQuery(slug, canReadProfile);
  const apiRange = useMemo(() => toApiDateRange(range, profileQ.data?.timezone), [range, profileQ.data?.timezone]);
  const apiBranchId = useMemo(
    () => meQ.data?.branchId ?? resolveOptionalBranchId(branchFilter, branchesQ.data?.items ?? []),
    [meQ.data?.branchId, branchFilter, branchesQ.data?.items],
  );
  const insightsQ = useTenantInsightsQuery(slug, { ...apiRange, branchId: apiBranchId }, true);

  const errMsg = !slug
    ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
    : insightsQ.error instanceof ApiError
      ? insightsQ.error.toUserMessage(lang)
      : insightsQ.isError
        ? t("Failed to load insights.", "تعذر تحميل الرؤى.")
        : null;
  const cards = insightsQ.data?.cards ?? [];
  const source = insightsQ.data?.source;
  const generatedAt = insightsQ.data?.generatedAt;
  const reason = insightsQ.data?.reason;

  return (
    <>
      <PageHeader
        eyebrow={<span className="inline-flex items-center gap-1.5"><Sparkles className="size-4" />{t("Business insights", "رؤى الأعمال")}</span>}
        title={t("What your data is telling you", "ماذا تقول بياناتك")}
        description={t("Live insights generated from your café's orders, payments, and stock.", "رؤى مباشرة مولّدة من طلبات ومدفوعات ومخزون مقهاك.")}
        actions={
          <Button variant="outline" onClick={() => void insightsQ.refetch()} disabled={insightsQ.isFetching}>
            <RefreshCw className={insightsQ.isFetching ? "animate-spin" : ""} />
            {t("Refresh", "تحديث")}
          </Button>
        }
      />

      <div className="surface-card mb-6 flex flex-wrap items-center gap-3 p-3 sm:p-4">
        <BranchFilter className="h-10 w-full min-w-44 gap-2 rounded-xl sm:w-auto" />
        <RangeTabs value={key} onChange={setKey} custom={custom} onCustom={setCustom} />
        {generatedAt && (
          <span className="num text-xs text-muted-foreground lg:ms-auto">
            {source ? `${source} · ` : ""}
            {t("Generated", "تم التوليد")} {time(generatedAt)}
          </span>
        )}
      </div>

      <ApiStatusBanner isLoading={insightsQ.isLoading} errorMessage={errMsg} onRetry={() => void insightsQ.refetch()} />

      {reason && (
        <div className="mb-4 rounded-xl border border-border bg-tint px-4 py-3 text-sm text-muted-foreground">
          {reason}
        </div>
      )}

      {!insightsQ.isLoading && !insightsQ.isError && cards.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title={t("No insights yet", "لا توجد رؤى بعد")}
          description={reason ?? t("Insights appear after sufficient order activity in the selected range.", "تظهر الرؤى بعد توفر نشاط طلبات كافٍ في الفترة المحددة.")}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {cards.map((c, idx) => (
            <ApiInsightCard key={`${c.title}-${idx}`} card={c} delay={idx * 60} />
          ))}
        </div>
      )}
    </>
  );
}

function DemoOwnerInsights() {
  const { t, money, pct, time } = useI18n();
  const { data, cafe } = useOwnerScope();
  const [stamp, setStamp] = useState(Date.now());
  const [loading, setLoading] = useState(false);
  const insights = useMemo(() => {
    void stamp;
    return computeInsights(data, cafe.id, { money, pct });
  }, [data, cafe.id, money, pct, stamp]);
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
