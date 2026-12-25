import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle, ArrowRight, Banknote, BarChart3, BookOpen, Boxes, ClipboardList, Clock, Coins, CreditCard, History,
  PackagePlus, QrCode, Receipt, RefreshCw, ShieldAlert, ShoppingBag, Sparkles, Store, Trophy, Users, Wifi, X,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Section, InfoTip } from "@/shared/components/layouts/PageHeader";
import { StatCard, type Delta } from "@/shared/components/ui/StatCard";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { BarList, BarsChart, DonutChart, Meter, SplitBar, TrendChart } from "@/shared/components/ui/Charts";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { RangeTabs } from "../components/RangeTabs";
import { BranchFilter } from "../components/BranchFilter";
import { InsightCard } from "../components/InsightCard";
import { useOwnerScope, useRange, usePersistentState } from "../hooks/scope";
import { Button } from "@/shared/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { useI18n } from "@/i18n";
import { demo } from "@/state/demo/store";
import { DEMO } from "@/state/demo/config";
import {
  billSummary, branchPerformance, computeInsights, defaultGranularity, inventoryAlerts, leakageSignals, ordersBySource, ordersIn,
  paymentSplit, peakHours, previousRange, productPerformance, rangeDays, revenueSeries, salesMetrics, statusOverview, wifiAttach,
  type Granularity, type LeakageSignal,
} from "@/state/demo/selectors";
import { productImage } from "@/state/demo/images";
import { cn } from "@/shared/utils/cn";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { ApiInsightCard } from "../components/ApiInsightCard";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { hasTenantPermission, resolveOptionalBranchId, toApiDateRange, useSelectedBranchFilter } from "@/backend/tenant/branch-context";
import {
  useTenantBranchesQuery,
  useTenantCafeProfileQuery,
  useTenantDashboardLeakageQuery,
  useTenantDashboardQuery,
  useTenantInsightsQuery,
  useTenantMeQuery,
} from "@/backend/query/use-api-queries";
import { ApiError } from "@/backend/errors/api-error";

export function OwnerDashboardPage() {
  const { data, cafe, tenant } = useOwnerScope();
  const isApi = resolveDomainSource("owner") === "api";

  if (isApi) return <ApiDashboard />;

  const hasOrders = data.orders.some((o) => o.cafeId === cafe.id);
  if (!hasOrders) return <SetupChecklist ownerFirst={tenant?.ownerName.split(" ")[0] ?? ""} />;
  return <Dashboard />;
}

function ApiDashboard() {
  const { t, lang, money, num, pct, dayMonth, hourLabel, time } = useI18n();
  const slug = getActiveTenantSlug();
  const { key, setKey, range, custom, setCustom, refresh } = useRange("7d", "owner-dashboard-range");
  const [branchFilter, setBranchFilter] = useSelectedBranchFilter(slug);
  const meQ = useTenantMeQuery(slug, true);
  const canReadBranches = hasTenantPermission(meQ.data, "branches.read");
  const canReadProfile = hasTenantPermission(meQ.data, "cafe-profile.manage");
  const branchesQ = useTenantBranchesQuery(slug, canReadBranches);
  const profileQ = useTenantCafeProfileQuery(slug, canReadProfile);
  const cafeTimezone = profileQ.data?.timezone;
  const apiRange = useMemo(() => toApiDateRange(range, cafeTimezone), [range, cafeTimezone]);
  const branches = useMemo(() => branchesQ.data?.items ?? [], [branchesQ.data?.items]);
  const apiBranchId = useMemo(
    () => meQ.data?.branchId ?? resolveOptionalBranchId(branchFilter, branches),
    [meQ.data?.branchId, branchFilter, branches],
  );

  const dashQ = useTenantDashboardQuery(slug, { ...apiRange, branchId: apiBranchId }, true);
  const leakageQ = useTenantDashboardLeakageQuery(slug, { ...apiRange, branchId: apiBranchId }, true);
  const insightsQ = useTenantInsightsQuery(slug, { ...apiRange, branchId: apiBranchId }, true);

  const errMsg = !slug
    ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
    : dashQ.error instanceof ApiError
      ? dashQ.error.toUserMessage(lang)
      : dashQ.isError
        ? t("Failed to load dashboard.", "تعذر تحميل لوحة التحكم.")
        : null;

  const d = dashQ.data;
  const leakage = leakageQ.data;
  const insights = insightsQ.data;

  const branchName = apiBranchId
    ? (branches.find((b) => b.id === apiBranchId)?.name ?? apiBranchId)
    : t("All branches", "كل الفروع");
  const rangeLabel =
    key === "today"
      ? t("Today", "اليوم")
      : key === "7d"
        ? t("Last 7 days", "آخر 7 أيام")
        : key === "30d"
          ? t("Last 30 days", "آخر 30 يومًا")
          : `${dayMonth(range.from)} – ${dayMonth(range.to)}`;

  const onRefresh = () => {
    refresh();
    void Promise.all([dashQ.refetch(), leakageQ.refetch(), insightsQ.refetch()]);
    toast.success(t("Dashboard refreshed", "تم تحديث اللوحة"));
  };

  const sales = Number(d?.metrics.sales ?? 0);
  const collected = Number(d?.metrics.collected ?? 0);
  const ordersCount = Number(d?.metrics.orders ?? 0);
  const aov = d?.metrics.averageOrderValue != null ? Number(d.metrics.averageOrderValue) : null;
  const cashPay = Number(d?.metrics.paymentSplit?.cash ?? 0);
  const onlinePay = Number(d?.metrics.paymentSplit?.online ?? 0);
  const totalPay = cashPay + onlinePay;
  const wifiRate = d?.metrics.wifiAttachRate?.rate != null ? Number(d.metrics.wifiAttachRate.rate) : null;
  const wifiReason = d?.metrics.wifiAttachRate?.reason;
  const peakData = useMemo(
    () =>
      (d?.metrics.peakHours ?? [])
        .map((p) => ({ hour: Number(p.hour), orders: Number(p.orders) }))
        .sort((a, b) => a.hour - b.hour),
    [d?.metrics.peakHours],
  );
  const maxPeak = Math.max(0, ...peakData.map((p) => p.orders));
  const bestBySales = (d?.metrics.bestSellersBySales ?? []).map((item) => ({
    label: item.name,
    value: Number(item.sales ?? 0),
    sub: `${num(Number(item.quantity ?? 0))} ${t("sold", "مبيع")}`,
  }));
  const bestByQty = (d?.metrics.bestSellersByQuantity ?? []).map((item) => ({
    label: item.name,
    value: Number(item.quantity ?? 0),
    sub: money(Number(item.sales ?? 0)),
  }));
  const nearExpiry = d?.metrics.nearExpiryItems ?? [];
  const leakageSignalsList = leakage?.signals ?? [];

  return (
    <>
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-secondary">
            <Store className="size-3.5" />
            {profileQ.data?.cafeName ?? slug ?? t("CafeHub", "CafeHub")}
          </span>
        }
        title={t("Owner dashboard", "لوحة المالك")}
        description={t("Live café metrics, leakage signals, and business insights from CafeHub backend.", "مؤشرات المقهى المباشرة وإشارات التسرب ورؤى الأعمال من خادم CafeHub.")}
        actions={
          <>
            <Button asChild variant="outline" size="sm"><Link to="/owner/orders"><ClipboardList />{t("Live orders", "الطلبات الحية")}</Link></Button>
            <Button asChild variant="outline" size="sm"><Link to="/owner/menu"><BookOpen />{t("Edit menu", "تعديل القائمة")}</Link></Button>
            <Button asChild variant="outline" size="sm"><Link to="/owner/inventory"><PackagePlus />{t("Receive stock", "استلام مخزون")}</Link></Button>
          </>
        }
      />

      <div className="surface-card mb-6 flex flex-wrap items-center gap-x-3 gap-y-3 p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <BranchFilter className="h-10 w-full min-w-44 gap-2 rounded-xl sm:w-auto" />
          <RangeTabs value={key} onChange={setKey} custom={custom} onCustom={setCustom} />
        </div>
        <div className="flex flex-wrap items-center gap-2 lg:ms-auto">
          <ul className="flex flex-wrap items-center gap-1.5 text-xs" aria-label={t("Active filters", "عوامل التصفية النشطة")}>
            <li className="inline-flex items-center gap-1 rounded-full bg-chip px-2.5 py-1 font-semibold text-primary">
              <Store className="size-3" />{branchName}
              {apiBranchId && (
                <button
                  type="button"
                  onClick={() => setBranchFilter("all")}
                  className="ms-0.5 rounded-full p-0.5 hover:bg-sand"
                  aria-label={t("Clear branch filter", "إلغاء تصفية الفرع")}
                >
                  <X className="size-3" />
                </button>
              )}
            </li>
            <li className="num inline-flex items-center gap-1 rounded-full bg-chip px-2.5 py-1 font-semibold text-primary">
              <Clock className="size-3" />{rangeLabel}
              {key !== "7d" && (
                <button
                  type="button"
                  onClick={() => setKey("7d")}
                  className="ms-0.5 rounded-full p-0.5 hover:bg-sand"
                  aria-label={t("Reset date range", "إعادة ضبط الفترة")}
                >
                  <X className="size-3" />
                </button>
              )}
            </li>
          </ul>
          <Button variant="ghost" size="sm" onClick={onRefresh} disabled={dashQ.isFetching} className="text-muted-foreground">
            <RefreshCw className={dashQ.isFetching ? "animate-spin" : ""} />
            {t("Refresh", "تحديث")}
          </Button>
        </div>
      </div>

      <ApiStatusBanner isLoading={dashQ.isLoading} errorMessage={errMsg} onRetry={() => void dashQ.refetch()} />

      {!dashQ.isError && d && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <StatCard icon={Coins} tone="dark" label={t("Sales", "المبيعات")} value={sales} format={(n) => money(n)} />
            <StatCard icon={Banknote} label={t("Collected", "المحصّل")} value={collected} format={(n) => money(n)} delay={60} />
            <StatCard icon={ShoppingBag} label={t("Orders", "الطلبات")} value={ordersCount} format={(n) => num(n)} delay={120} />
            <StatCard
              icon={Receipt}
              label={t("Average order value", "متوسط قيمة الطلب")}
              value={aov ?? 0}
              format={(n) => (aov === null ? "—" : money(n))}
              delay={180}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Section title={t("Payment split", "توزيع الدفع")} icon={CreditCard} collapseId="api-dash-pay">
              <div className="space-y-3">
                <SplitBar
                  parts={[
                    { label: t("Cash", "نقدًا"), value: cashPay, color: "var(--chart-1)" },
                    { label: t("Online", "إلكتروني"), value: onlinePay, color: "var(--chart-2)" },
                  ]}
                />
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl bg-tint p-3">
                    <p className="text-xs text-muted-foreground">{t("Cash", "نقدًا")}</p>
                    <p className="num mt-0.5 font-bold">{money(cashPay)}</p>
                    <p className="num text-xs text-muted-foreground">{totalPay > 0 ? pct((cashPay / totalPay) * 100) : "—"}</p>
                  </div>
                  <div className="rounded-xl bg-tint p-3">
                    <p className="text-xs text-muted-foreground">{t("Online", "إلكتروني")}</p>
                    <p className="num mt-0.5 font-bold">{money(onlinePay)}</p>
                    <p className="num text-xs text-muted-foreground">{totalPay > 0 ? pct((onlinePay / totalPay) * 100) : "—"}</p>
                  </div>
                </div>
              </div>
            </Section>

            <Section title={t("WiFi attach rate", "معدل إرفاق الواي فاي")} icon={Wifi} collapseId="api-dash-wifi">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="num text-3xl font-bold text-ink">
                    {wifiRate !== null ? pct(wifiRate <= 1 ? wifiRate * 100 : wifiRate) : "—"}
                  </p>
                  {wifiReason && <p className="mt-1 text-sm text-muted-foreground">{wifiReason}</p>}
                </div>
              </div>
            </Section>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Section title={t("Peak hours", "ساعات الذروة")} icon={Clock} collapseId="api-dash-peaks">
              {peakData.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("No hourly order data in this range.", "لا توجد بيانات ساعات ذروة في هذه الفترة.")}</p>
              ) : (
                <BarsChart
                  data={peakData}
                  dataKey="orders"
                  xKey="hour"
                  fmt={(n) => `${num(n)} ${t("orders", "طلب")}`}
                  xFmt={(h) => hourLabel(Number(h))}
                  highlight={(row) => Number(row.orders) === maxPeak && maxPeak > 0}
                />
              )}
            </Section>

            <Section title={t("Best sellers", "الأكثر مبيعًا")} icon={Trophy} collapseId="api-dash-top">
              <Tabs defaultValue="sales">
                <TabsList className="mb-3">
                  <TabsTrigger value="sales">{t("By sales", "حسب المبيعات")}</TabsTrigger>
                  <TabsTrigger value="quantity">{t("By quantity", "حسب الكمية")}</TabsTrigger>
                </TabsList>
                <TabsContent value="sales">
                  {bestBySales.length === 0 ? (
                    <p className="text-sm text-muted-foreground">{t("No best sellers in this range.", "لا توجد أصناف مباعة في هذه الفترة.")}</p>
                  ) : (
                    <BarList items={bestBySales} fmt={(n) => money(n)} />
                  )}
                </TabsContent>
                <TabsContent value="quantity">
                  {bestByQty.length === 0 ? (
                    <p className="text-sm text-muted-foreground">{t("No best sellers in this range.", "لا توجد أصناف مباعة في هذه الفترة.")}</p>
                  ) : (
                    <BarList items={bestByQty} fmt={(n) => num(n)} />
                  )}
                </TabsContent>
              </Tabs>
            </Section>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Section
              title={t("Near-expiry stock", "مخزون قريب الانتهاء")}
              icon={AlertTriangle}
              collapseId="api-dash-expiry"
              actions={<Button asChild variant="ghost" size="sm"><Link to="/owner/inventory">{t("Inventory", "المخزون")}</Link></Button>}
            >
              {nearExpiry.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("No near-expiry batches.", "لا توجد دفعات قريبة الانتهاء.")}</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {nearExpiry.map((item) => (
                    <li key={`${item.itemId}-${item.batchId}`} className="flex items-center justify-between gap-2 rounded-xl bg-tint px-3 py-2">
                      <span className="truncate font-medium">{item.itemName}</span>
                      <span className="num shrink-0 text-xs text-muted-foreground">{item.expiryDate}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Section>

            <Section
              title={t("Leakage signals", "إشارات التسرب")}
              icon={ShieldAlert}
              collapseId="api-dash-leakage"
              description={t(`${num(Number(d.leakage?.signalCount ?? leakageSignalsList.length))} signals`, `${num(Number(d.leakage?.signalCount ?? leakageSignalsList.length))} إشارة`)}
            >
              {leakageQ.isLoading ? (
                <div className="skeleton-shimmer h-28 rounded-xl" />
              ) : (
                <div className="space-y-3">
                  {leakage?.notice && <p className="text-xs text-muted-foreground">{leakage.notice}</p>}
                  {leakageSignalsList.length === 0 ? (
                    <p className="text-sm text-muted-foreground">{t("No leakage signals in this range.", "لا توجد إشارات تسرب في هذه الفترة.")}</p>
                  ) : (
                    <ul className="space-y-2 text-sm">
                      {leakageSignalsList.map((sig) => (
                        <li key={sig.key} className="flex items-center justify-between gap-3 rounded-xl bg-tint px-3 py-2">
                          <div className="min-w-0">
                            <p className="truncate font-medium">{sig.key}</p>
                            <p className="num text-xs text-muted-foreground">
                              {num(Number(sig.count))} {t("events", "حالة")} · {sig.contributors.length} {t("contributors", "مساهم")}
                            </p>
                          </div>
                          <span className="num shrink-0 font-bold text-ink">{money(Number(sig.value))}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </Section>
          </div>

          <Section
            title={
              insights?.source && /ai|llm|openai|gemini/i.test(insights.source)
                ? t("AI Business Insights", "رؤى الأعمال بالذكاء الاصطناعي")
                : t("Rules-based business insights", "رؤى الأعمال المبنية على القواعد")
            }
            icon={Sparkles}
            collapseId="api-dash-insights"
            description={insights?.generatedAt ? `${insights.source ? `${insights.source} · ` : ""}${time(insights.generatedAt)}` : undefined}
            actions={<Button asChild variant="ghost" size="sm"><Link to="/owner/insights">{t("All insights", "كل الرؤى")}</Link></Button>}
          >
            {insightsQ.isLoading ? (
              <div className="grid gap-4 md:grid-cols-2"><div className="skeleton-shimmer h-40 rounded-2xl" /><div className="skeleton-shimmer h-40 rounded-2xl" /></div>
            ) : insights?.cards?.length ? (
              <div className="grid gap-4 md:grid-cols-2">
                {insights.cards.slice(0, 4).map((card, idx) => (
                  <ApiInsightCard key={`${card.title}-${idx}`} card={card} delay={idx * 50} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                {insights?.reason ?? t("No insights available for the selected range.", "لا توجد رؤى متاحة للفترة المحددة.")}
              </p>
            )}
          </Section>
        </div>
      )}
    </>
  );
}

function SetupChecklist({ ownerFirst }: { ownerFirst: string }) {
  const { t } = useI18n();
  const { data, cafe } = useOwnerScope();
  const branches = data.branches.filter((b) => b.cafeId === cafe.id);
  const steps = [
    { done: data.products.some((p) => p.cafeId === cafe.id), label: t("Add your first menu items", "أضف أول أصناف القائمة"), to: "/owner/menu", icon: BookOpen },
    { done: data.tables.some((tb) => branches.some((b) => b.id === tb.branchId)), label: t("Print table QR codes", "اطبع أكواد الطاولات"), to: "/owner/tables", icon: QrCode },
    { done: data.staff.some((s) => s.cafeId === cafe.id), label: t("Invite your staff", "أضف فريقك"), to: "/owner/staff", icon: Users },
    { done: data.wifiPackages.some((w) => w.cafeId === cafe.id), label: t("Set your WiFi policy", "حدد سياسة الواي فاي"), to: "/owner/wifi", icon: Wifi },
  ];
  return (
    <>
      <PageHeader title={t(`Welcome, ${ownerFirst}!`, `أهلًا ${ownerFirst}!`)} description={t("Your café workspace is ready. Complete these steps to take your first QR order.", "مساحة عمل مقهاك جاهزة. أكمل هذه الخطوات لاستقبال أول طلب QR.")} />
      <ol className="grid gap-4 md:grid-cols-2">
        {steps.map((s, i) => (
          <li key={s.to} className="row-in" style={{ animationDelay: `${i * 70}ms` }}>
            <Link to={s.to} className="hover-lift surface-card flex items-center gap-4 p-5">
              <span className={cn("grid size-12 place-items-center rounded-xl", s.done ? "bg-success-soft text-success" : "bg-chip text-secondary")}><s.icon className="size-5" /></span>
              <div className="flex-1"><p className="text-xs text-muted-foreground">{t(`Step ${i + 1}`, `الخطوة ${i + 1}`)}</p><p className="font-semibold">{s.label}</p></div>
              {s.done ? <StatusBadge status="ready" label={t("Done", "تم")} /> : <ArrowRight className="size-4 flip-rtl text-muted-foreground" />}
            </Link>
          </li>
        ))}
      </ol>
      <EmptyState className="mt-6" icon={ShoppingBag} title={t("No orders yet", "لا توجد طلبات بعد")} description={t("Sales, payments and insights appear here as soon as guests start ordering.", "تظهر المبيعات والمدفوعات والرؤى هنا بمجرد بدء الطلبات.")} />
    </>
  );
}

function Dashboard() {
  const i18n = useI18n();
  const { t, L, money, num, pct, dayMonth, hourLabel, time } = i18n;
  const { data, cafe, branchId, branches, tenant } = useOwnerScope();
  const { key, setKey, range, custom, setCustom, refresh } = useRange("7d", "owner-dashboard-range");
  const [updatedAt, setUpdatedAt] = useState(() => Date.now());
  const [weekly, setWeekly] = usePersistentState("owner-dashboard-weekly", false);
  const [compare, setCompare] = usePersistentState("owner-dashboard-compare", true);

  const days = rangeDays(range);
  const baseGran = defaultGranularity(range);
  const gran: Granularity = baseGran === "day" && days >= 14 && weekly ? "week" : baseGran;
  const prevRange = useMemo(() => previousRange(range), [range]);

  const m = useMemo(() => salesMetrics(data, cafe.id, range, branchId), [data, cafe.id, range, branchId]);
  const prev = useMemo(() => salesMetrics(data, cafe.id, prevRange, branchId), [data, cafe.id, prevRange, branchId]);
  const series = useMemo(() => revenueSeries(data, cafe.id, range, branchId, gran), [data, cafe.id, range, branchId, gran]);
  const wifi = useMemo(() => wifiAttach(data, cafe.id, range, branchId), [data, cafe.id, range, branchId]);
  const prevWifi = useMemo(() => wifiAttach(data, cafe.id, prevRange, branchId), [data, cafe.id, prevRange, branchId]);
  const pay = useMemo(() => paymentSplit(data, cafe.id, range, branchId), [data, cafe.id, range, branchId]);
  const src = useMemo(() => ordersBySource(data, cafe.id, range, branchId), [data, cafe.id, range, branchId]);
  const peaks = useMemo(() => peakHours(data, cafe.id, range, branchId), [data, cafe.id, range, branchId]);
  const top = useMemo(() => productPerformance(data, cafe.id, range, branchId).slice(0, 5), [data, cafe.id, range, branchId]);
  const leaks = useMemo(() => leakageSignals(data, cafe.id, range, branchId), [data, cafe.id, range, branchId]);
  const bp = useMemo(() => branchPerformance(data, cafe.id, range), [data, cafe.id, range]);
  const inRange = useMemo(() => ordersIn(data, cafe.id, range, branchId), [data, cafe.id, range, branchId]);
  const status = statusOverview(inRange);
  const alerts = useMemo(() => inventoryAlerts(data, cafe.id, branchId), [data, cafe.id, branchId]);
  const insights = useMemo(() => computeInsights(data, cafe.id, { money, pct }), [data, cafe.id, money, pct]);
  const firstOrderAt = useMemo(() => Math.min(...data.orders.filter((o) => o.cafeId === cafe.id).map((o) => new Date(o.createdAt).getTime())), [data.orders, cafe.id]);

  // Only compare when the demo history covers the whole previous window; a partial window would exaggerate change.
  const hasPrev = prev.validOrders > 0 && firstOrderAt <= prevRange.from + 86_400_000;
  const delta = (a: number, b: number): Delta | null => (hasPrev && b > 0 ? { value: pct(Math.abs(((a - b) / b) * 100)), up: a >= b } : null);
  const ptsDelta = (a: number, b: number): Delta | null => (hasPrev ? { value: `${num(Math.abs(a - b), 1)} ${t("pts", "نقطة")}`, up: a >= b } : null);
  const rangeLabel = key === "today" ? t("Today", "اليوم") : key === "7d" ? t("Last 7 days", "آخر 7 أيام") : key === "30d" ? t("Last 30 days", "آخر 30 يومًا") : `${dayMonth(range.from)} – ${dayMonth(range.to)}`;
  const vsLabel = !hasPrev ? t("No data for the previous period", "لا بيانات للفترة السابقة") : key === "today" ? t("vs yesterday, same hours", "مقارنة بأمس لنفس الساعات") : t(`vs previous ${days} days`, `مقارنة بالـ${days} يومًا السابقة`);
  const xFmt = (v: string | number) => gran === "hour" ? hourLabel(new Date(Number(v)).getHours()) : gran === "week" ? t(`Wk of ${dayMonth(Number(v))}`, `أسبوع ${dayMonth(Number(v))}`) : dayMonth(Number(v));
  const branchName = branchId ? L(branches.find((b) => b.id === branchId)?.name) : t("All branches", "كل الفروع");
  const ownerFirst = tenant?.ownerName.split(" ")[0] ?? "";
  const hour = new Date().getHours();
  const greet = hour < 12 ? t("Good morning", "صباح الخير") : hour < 18 ? t("Good afternoon", "مساء الخير") : t("Good evening", "مساء الخير");
  const branchLabel = (id: string) => L(data.branches.find((b) => b.id === id)?.name);
  const tableLabel = (id: string) => data.tables.find((x) => x.id === id)?.label ?? "";

  const onRefresh = () => {
    demo.settleStaleSimulations(Date.now());
    refresh();
    setUpdatedAt(Date.now());
    toast.success(t("Dashboard refreshed", "تم تحديث اللوحة"));
  };

  const recentOrders = inRange.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);

  return (
    <>
      <PageHeader
        eyebrow={<span className="inline-flex items-center gap-2 text-xs font-semibold text-secondary"><Store className="size-3.5" />{L(cafe.name)}<DemoTag label={t("Demo data", "بيانات تجريبية")} /></span>}
        title={t(`${greet}, ${ownerFirst}!`, `${greet}، ${ownerFirst}!`)}
        description={t("Your business at a glance. Every number below comes from the same orders, bills and payments your team works with.", "نظرة سريعة على عملك. كل الأرقام هنا محسوبة من نفس الطلبات والفواتير والمدفوعات التي يعمل عليها فريقك.")}
        actions={
          <>
            <Button asChild variant="outline" size="sm"><Link to="/owner/orders"><ClipboardList />{t("Live orders", "الطلبات الحية")}</Link></Button>
            <Button asChild variant="outline" size="sm"><Link to="/owner/menu"><BookOpen />{t("Edit menu", "تعديل القائمة")}</Link></Button>
            <Button asChild variant="outline" size="sm"><Link to="/owner/inventory"><PackagePlus />{t("Receive stock", "استلام مخزون")}</Link></Button>
          </>
        }
      />

      {/* Filter bar */}
      <div className="surface-card mb-6 flex flex-wrap items-center gap-x-3 gap-y-3 p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <BranchFilter className="h-10 w-full min-w-44 gap-2 rounded-xl sm:w-auto" />
          <RangeTabs value={key} onChange={setKey} custom={custom} onCustom={setCustom} minDate={firstOrderAt} />
        </div>
        <div className="flex flex-wrap items-center gap-2 lg:ms-auto">
          <ul className="flex flex-wrap items-center gap-1.5 text-xs" aria-label={t("Active filters", "عوامل التصفية النشطة")}>
            <li className="inline-flex items-center gap-1 rounded-full bg-chip px-2.5 py-1 font-semibold text-primary">
              <Store className="size-3" />{branchName}
              {branchId && <button type="button" onClick={() => demo.patchSession({ ownerBranchFilter: "all" })} className="ms-0.5 rounded-full p-0.5 hover:bg-sand" aria-label={t("Clear branch filter", "إلغاء تصفية الفرع")}><X className="size-3" /></button>}
            </li>
            <li className="num inline-flex items-center gap-1 rounded-full bg-chip px-2.5 py-1 font-semibold text-primary">
              <Clock className="size-3" />{rangeLabel}
              {key !== "7d" && <button type="button" onClick={() => setKey("7d")} className="ms-0.5 rounded-full p-0.5 hover:bg-sand" aria-label={t("Reset date range", "إعادة ضبط الفترة")}><X className="size-3" /></button>}
            </li>
          </ul>
          <Button variant="ghost" size="sm" onClick={onRefresh} className="text-muted-foreground">
            <RefreshCw />
            <span className="num">{t(`Updated ${time(updatedAt)}`, `آخر تحديث ${time(updatedAt)}`)}</span>
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={Coins} tone="dark" label={t("Revenue (gross sales)", "الإيراد (إجمالي المبيعات)")} value={m.sales} format={(n) => money(n)} delta={delta(m.sales, prev.sales)} deltaLabel={vsLabel}
          hint={t("Sum of order totals (menu items + WiFi packages) for non-rejected orders in the selected period and branch. This is sales, not net profit.", "مجموع قيم الطلبات (الأصناف + باقات الواي فاي) للطلبات غير المرفوضة في الفترة والفرع المحددين. هذه مبيعات وليست صافي ربح.")} />
        <StatCard icon={ClipboardList} label={t("Orders", "الطلبات")} value={m.validOrders} format={(n) => num(n)} delta={delta(m.validOrders, prev.validOrders)} deltaLabel={vsLabel} delay={60}
          sub={m.rejected ? t(`${m.rejected} rejected, not counted`, `${m.rejected} مرفوض غير محتسب`) : undefined}
          hint={t("Guest QR and captain-assisted orders that were not rejected. Each “Order more” is its own order.", "طلبات QR وطلبات الكابتن غير المرفوضة. كل «اطلب المزيد» طلب مستقل.")} />
        <StatCard icon={Receipt} label={t("Average order value", "متوسط قيمة الطلب")} value={m.aov} format={(n) => money(n)} delta={delta(m.aov, prev.aov)} deltaLabel={vsLabel} delay={120}
          hint={t("Revenue ÷ orders, for the same period and branch.", "الإيراد ÷ عدد الطلبات لنفس الفترة والفرع.")} />
        <StatCard icon={Wifi} label={t("WiFi attach rate", "نسبة إرفاق الواي فاي")} value={wifi.rate} format={(n) => pct(Math.round(n * 10) / 10)} delta={ptsDelta(wifi.rate, prevWifi.rate)} deltaLabel={vsLabel} delay={180}
          sub={t(`${money(wifi.sales)} paid WiFi sales`, `${money(wifi.sales)} مبيعات واي فاي مدفوع`)}
          hint={t("Orders that included a paid WiFi package ÷ eligible orders. " + DEMO.wifiEligibility.en, "الطلبات التي تضمنت باقة واي فاي مدفوعة ÷ الطلبات المؤهلة. " + DEMO.wifiEligibility.ar)} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* C. Revenue */}
        <Section className="xl:col-span-8" collapseId="owner-revenue" icon={BarChart3} title={t("Revenue trend", "اتجاه الإيراد")}
          description={`${rangeLabel} · ${branchName}`}
          info={t("Gross sales per period bucket. The dashed line is the same bucket in the previous period.", "إجمالي المبيعات لكل فترة. الخط المتقطع هو نفس الفترة في المدة السابقة.")}
          actions={
            <div className="flex items-center gap-1.5">
              {baseGran === "day" && days >= 14 && (
                <Tabs value={weekly ? "week" : "day"} onValueChange={(v) => setWeekly(v === "week")}>
                  <TabsList className="h-8 rounded-lg p-0.5"><TabsTrigger value="day" className="h-7 rounded-md px-2.5 text-xs">{t("Daily", "يومي")}</TabsTrigger><TabsTrigger value="week" className="h-7 rounded-md px-2.5 text-xs">{t("Weekly", "أسبوعي")}</TabsTrigger></TabsList>
                </Tabs>
              )}
              <Button variant={compare ? "secondary" : "ghost"} size="sm" className="h-8 text-xs" onClick={() => setCompare(!compare)} aria-pressed={compare}>{t("Compare", "مقارنة")}</Button>
            </div>
          }>
          {m.validOrders === 0 ? (
            <EmptyState icon={BarChart3} title={t("No sales in this period", "لا مبيعات في هذه الفترة")} description={t("Try a longer date range or another branch.", "جرّب فترة أطول أو فرعًا آخر.")} />
          ) : (
            <>
              <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 rounded bg-primary" />{t("This period", "هذه الفترة")} · <span className="num font-semibold text-ink">{money(m.sales)}</span></span>
                {compare && <span className="inline-flex items-center gap-1.5"><span className="h-0 w-4 border-t-2 border-dashed border-chart-4" />{t("Previous period", "الفترة السابقة")} · <span className="num font-semibold text-ink">{hasPrev ? money(prev.sales) : "—"}</span></span>}
              </div>
              <TrendChart data={series as never} dataKey="sales" xKey="t" fmt={(n) => money(n)} xFmt={xFmt} compareKey={compare && hasPrev ? "prevSales" : undefined} height={300}
                names={{ sales: t("This period", "هذه الفترة"), prevSales: t("Previous period", "الفترة السابقة") }} />
              <SeriesSummary series={series} gran={gran} xFmt={xFmt} />
            </>
          )}
        </Section>

        {/* G. Payment split */}
        <Section className="xl:col-span-4" collapseId="owner-payments" icon={CreditCard} title={t("Payment split", "توزيع المدفوعات")} description={t("Confirmed payment records", "سجلات الدفع المؤكدة")}
          info={t("Money is counted from each confirmed Cash or Online payment record. A Hybrid bill is a bill settled with both, so its money already sits inside Cash and Online — it is never a third method.", "تُحسب الأموال من كل سجل دفع نقدي أو أونلاين مؤكد. الفاتورة المختلطة سُددت بالطريقتين، لذا أموالها داخل النقدي والأونلاين بالفعل — وليست طريقة ثالثة.")}
          actions={<Button asChild variant="ghost" size="sm"><Link to="/owner/payments">{t("Ledger", "السجل")}</Link></Button>}>
          <p className="text-xs text-muted-foreground">{t("Confirmed collected", "المحصّل المؤكد")}</p>
          <p className="num mb-4 text-2xl font-bold text-ink">{money(pay.collected)}</p>
          <DonutChart height={120} fmt={(n) => money(n)}
            data={[{ name: t("Cash", "نقدي"), value: pay.cash.amount, color: "var(--chart-1)" }, { name: t("Online", "أونلاين"), value: pay.online.amount, color: "var(--chart-2)" }]} />
          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            {([["cash", pay.cashBills], ["online", pay.onlineBills], ["hybrid", pay.hybridBills]] as const).map(([k, v]) => (
              <div key={k} className="rounded-xl bg-muted/70 p-2.5"><StatusBadge status={k} /><p className="num mt-1.5 text-lg font-bold">{num(v)}</p><p className="text-[11px] text-muted-foreground">{t("bills", "فاتورة")}</p></div>
            ))}
          </div>
          {pay.hybridBills > 0 && (
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              {t(`Hybrid bills split into ${money(pay.hybridCash)} cash + ${money(pay.hybridOnline)} online, already included above.`, `الفواتير المختلطة مقسمة إلى ${money(pay.hybridCash)} نقدي + ${money(pay.hybridOnline)} أونلاين، ومحسوبة أعلاه.`)}
            </p>
          )}
          <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
            <Row label={t("Revenue in period", "إيراد الفترة")} value={money(pay.sales)} />
            <Row label={t("Still open on bills", "متبقٍ على فواتير مفتوحة")} value={money(pay.openAmount)} tone={pay.openAmount > 0 ? "warning" : undefined} sub={t(`${pay.openBills} bills`, `${pay.openBills} فاتورة`)} />
          </dl>
        </Section>

        {/* D. Orders analytics */}
        <Section className="xl:col-span-8" collapseId="owner-orders" icon={ClipboardList} title={t("Orders", "الطلبات")} description={`${rangeLabel} · ${branchName}`}
          actions={<Button asChild variant="ghost" size="sm"><Link to="/owner/orders">{t("All orders", "كل الطلبات")}</Link></Button>}>
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-semibold text-ink">{t("By status", "حسب الحالة")}</p>
              <div className="mb-5 grid grid-cols-3 gap-2">
                {status.map((s) => (
                  <div key={s.status} className="min-w-0 rounded-xl border border-border px-2.5 py-2">
                    <p className="num text-lg font-bold leading-tight">{num(s.count)}</p>
                    <StatusLabel status={s.status} />
                  </div>
                ))}
              </div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">{t("Order source", "مصدر الطلب")}</span>
                <span className="num text-muted-foreground">{num(src.total)} {t("orders", "طلب")}</span>
              </div>
              <SplitBar parts={[{ label: t("Guest QR", "QR ضيف"), value: src.qr.count, color: "var(--chart-2)" }, { label: t("Captain", "كابتن"), value: src.captain.count, color: "var(--chart-3)" }]} />
              <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-secondary" />{t("Guest QR", "QR ضيف")} · <span className="num font-semibold text-ink">{num(src.qr.count)}</span> ({pct(src.total ? Math.round((src.qr.count / src.total) * 100) : 0)})</span>
                <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-sage" />{t("Captain-assisted", "بمساعدة الكابتن")} · <span className="num font-semibold text-ink">{num(src.captain.count)}</span> ({pct(src.total ? Math.round((src.captain.count / src.total) * 100) : 0)})</span>
              </div>
              <p className="mb-1 mt-5 text-xs font-semibold text-ink">{t("Orders over time", "الطلبات عبر الوقت")}</p>
              <BarsChart data={series as never} dataKey="orders" xKey="t" fmt={(n) => num(n)} xFmt={xFmt} height={170} names={{ orders: t("Orders", "الطلبات") }} />
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-ink">{t("Recent orders", "أحدث الطلبات")}</p>
              {recentOrders.length === 0 ? <p className="text-sm text-muted-foreground">{t("No orders in this period.", "لا طلبات في هذه الفترة.")}</p> : (
                <ul className="divide-y divide-border">
                  {recentOrders.map((o) => {
                    const s = billSummary(data, o.billId);
                    return (
                      <li key={o.id}>
                        <Link to="/owner/orders" search={{ order: o.id }} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm transition-colors hover:bg-muted">
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold"><span className="num">#{o.number}</span> · {tableLabel(o.tableId)}</p>
                            <p className="truncate text-xs text-muted-foreground">{branchLabel(o.branchId)} · <span className="num">{money(o.total)}</span>{s?.fullyPaid ? ` · ${t("paid", "مدفوع")}` : ""}</p>
                          </div>
                          <StatusBadge status={o.status} />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </Section>

        {/* H. WiFi */}
        <Section className="xl:col-span-4" collapseId="owner-wifi" icon={Wifi} title={t("WiFi attach rate", "إرفاق الواي فاي")} description={`${rangeLabel} · ${branchName}`}
          actions={<Button asChild variant="ghost" size="sm"><Link to="/owner/wifi">{t("Packages", "الباقات")}</Link></Button>}>
          <div className="flex items-end justify-between gap-3">
            <p className="num text-3xl font-bold text-ink">{pct(Math.round(wifi.rate * 10) / 10)}</p>
            <p className="num pb-1 text-sm font-semibold">{money(wifi.sales)}</p>
          </div>
          <Meter value={wifi.withWifi} max={wifi.eligible} className="mt-3" />
          <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-xl bg-muted/70 p-3"><dt className="text-xs text-muted-foreground">{t("Eligible orders", "الطلبات المؤهلة")}</dt><dd className="num mt-0.5 text-lg font-bold">{num(wifi.eligible)}</dd></div>
            <div className="rounded-xl bg-muted/70 p-3"><dt className="text-xs text-muted-foreground">{t("With paid WiFi", "بواي فاي مدفوع")}</dt><dd className="num mt-0.5 text-lg font-bold">{num(wifi.withWifi)}</dd></div>
          </dl>
          <p className="mb-2 mt-5 text-xs font-semibold text-ink">{t("Package performance", "أداء الباقات")}</p>
          {wifi.packages.length ? <BarList items={wifi.packages.map((p) => ({ label: L(p.name), value: p.sales, sub: `×${p.count}` }))} fmt={(n) => money(n)} /> : <p className="text-sm text-muted-foreground">{t("No WiFi sold in this period.", "لم تُبع باقات في هذه الفترة.")}</p>}
          <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground"><DemoTag label={t("Assumption", "افتراض")} className="shrink-0" />{L(DEMO.wifiEligibility)}</p>
        </Section>

        {/* E. Best sellers */}
        <Section className="xl:col-span-5" collapseId="owner-best" icon={Trophy} title={t("Best sellers", "الأكثر مبيعًا")} description={`${rangeLabel} · ${branchName}`}
          info={t("Ranked by item sales value (unit price snapshot × quantity) on non-rejected orders.", "الترتيب حسب قيمة مبيعات الصنف (سعر الوحدة وقت الطلب × الكمية) للطلبات غير المرفوضة.")}
          actions={<Button asChild variant="ghost" size="sm"><Link to="/owner/reports">{t("Report", "التقرير")}</Link></Button>}>
          {top.length === 0 ? <EmptyState icon={Trophy} title={t("No item sales yet", "لا مبيعات أصناف بعد")} description={t("Best sellers appear once orders come in for this period.", "تظهر الأصناف الأكثر مبيعًا عند وصول طلبات في هذه الفترة.")} /> : (
            <ol className="space-y-3">
              {top.map((p, i) => {
                const prod = data.products.find((x) => x.id === p.productId);
                const cat = data.categories.find((c) => c.id === prod?.categoryId);
                return (
                  <li key={p.productId} className="flex items-center gap-3">
                    <span className={cn("num grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-bold", i === 0 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>{i + 1}</span>
                    {productImage(prod?.image) ? <img src={productImage(prod?.image)} alt={prod ? L(prod.name) : ""} className="size-11 shrink-0 rounded-xl object-cover" loading="lazy" decoding="async" onError={(e) => { e.currentTarget.style.display = "none"; }} /> : <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-chip"><ShoppingBag className="size-4 text-secondary" /></span>}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{L(p.name)}</p>
                      <p className="truncate text-xs text-muted-foreground">{L(cat?.name)} · <span className="num">×{num(p.qty)}</span></p>
                      <Meter value={p.sales} max={top[0].sales} className="mt-1.5 h-1.5" />
                    </div>
                    <span className="num shrink-0 text-sm font-bold">{money(p.sales)}</span>
                  </li>
                );
              })}
            </ol>
          )}
        </Section>

        {/* F. Peak hours */}
        <Section className="xl:col-span-7" collapseId="owner-peak" icon={Clock} title={t("Peak hours", "ساعات الذروة")} description={`${rangeLabel} · ${branchName}`}
          info={t(`Non-rejected orders by the hour they were placed. A peak is only named with at least ${DEMO.peakHoursMinOrders} orders in scope.`, `الطلبات غير المرفوضة حسب ساعة إنشائها. لا نحدد ذروة إلا مع ${DEMO.peakHoursMinOrders} طلبًا على الأقل.`)}>
          {peaks.total === 0 ? <EmptyState icon={Clock} title={t("No orders in this period", "لا طلبات في هذه الفترة")} /> : (
            <>
              <div className="mb-3 rounded-xl bg-tint px-3 py-2 text-sm">
                {peaks.sufficient && peaks.peak ? (
                  <p><span className="font-semibold">{t("Busiest hour:", "أكثر ساعة ازدحامًا:")}</span> <span className="num">{hourLabel(peaks.peak.hour)} – {hourLabel((peaks.peak.hour + 1) % 24)}</span> · <span className="num">{num(peaks.peak.orders)}</span> {t("orders", "طلب")} ({pct(Math.round((peaks.peak.orders / peaks.total) * 100))})</p>
                ) : (
                  <p className="text-muted-foreground">{t(`Only ${peaks.total} orders in scope — not enough to call a reliable peak. Try a longer range.`, `${peaks.total} طلبات فقط — غير كافية لتحديد ذروة موثوقة. جرّب فترة أطول.`)}</p>
                )}
              </div>
              <BarsChart data={peaks.hours as never} dataKey="orders" xKey="hour" fmt={(n) => num(n)} xFmt={(h) => hourLabel(Number(h))} height={210}
                highlight={peaks.sufficient && peaks.peak ? (r) => Number(r.orders) >= peaks.peak!.orders * 0.85 : undefined} names={{ orders: t("Orders", "الطلبات") }} />
            </>
          )}
        </Section>

        {/* I. Leakage */}
        <Section className="xl:col-span-6" collapseId="owner-leakage" icon={ShieldAlert} title={t("Revenue leakage signals", "مؤشرات تسرب الإيراد")} description={t("Signals to review — not confirmed losses", "مؤشرات للمراجعة — وليست خسائر مؤكدة")}>
          <ul className="space-y-2.5">
            {leaks.map((s) => <LeakRow key={s.id} s={s} />)}
          </ul>
          <div className="mt-4 rounded-xl border border-dashed border-border p-3 text-xs">
            <div className="flex items-center justify-between gap-2"><span className="text-muted-foreground">{t("Expected cash (confirmed + awaiting staff)", "النقدية المتوقعة (مؤكد + بانتظار الفريق)")}</span><span className="num font-semibold">{money(pay.expectedCash)}</span></div>
            <div className="mt-1 flex items-center justify-between gap-2"><span className="text-muted-foreground">{t("Confirmed cash", "النقدية المؤكدة")}</span><span className="num font-semibold">{money(pay.cash.amount)}</span></div>
            <div className="mt-1 flex items-center justify-between gap-2 border-t border-border pt-1"><span className="font-semibold">{t("Difference to reconcile", "الفرق المطلوب مطابقته")}</span><span className={cn("num font-bold", pay.expectedCash - pay.cash.amount > 0 && "text-warning")}>{money(pay.expectedCash - pay.cash.amount)}</span></div>
          </div>
        </Section>

        {/* J. Inventory */}
        <Section className="xl:col-span-6" collapseId="owner-inventory" icon={Boxes} title={t("Inventory alerts", "تنبيهات المخزون")} description={branchName}
          actions={<Button asChild variant="ghost" size="sm"><Link to="/owner/inventory">{t("Inventory", "المخزون")}</Link></Button>}>
          {alerts.length === 0 ? <EmptyState icon={Boxes} title={t("All stock is healthy", "كل المخزون في حالة جيدة")} description={t("No low-stock or expiring batches right now.", "لا أصناف منخفضة أو دفعات قاربت على الانتهاء الآن.")} /> : (
            <ul className="divide-y divide-border">
              {alerts.slice(0, 6).map((a, i) => (
                <li key={i} className="flex items-center gap-3 py-2.5 text-sm">
                  <AlertTriangle className={cn("size-4 shrink-0", a.kind === "expired" ? "text-danger" : "text-warning")} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{L(a.name)}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {branchLabel(a.branchId)} · <span className="num">{num(a.qty, 2)} {a.unit}</span>
                      {a.kind === "low" ? <> · {t("threshold", "الحد")} <span className="num">{num(a.threshold ?? 0, 2)} {a.unit}</span></> : a.expiresAt ? <> · {t("expires", "ينتهي")} <span className="num">{dayMonth(a.expiresAt)}</span>{a.batchCode && <> · <span className="num">{a.batchCode}</span></>}</> : null}
                    </p>
                  </div>
                  <StatusBadge status={a.kind} />
                </li>
              ))}
            </ul>
          )}
          {alerts.length > 6 && <p className="mt-2 text-xs text-muted-foreground">{t(`+${alerts.length - 6} more in inventory`, `+${alerts.length - 6} أخرى في المخزون`)}</p>}
        </Section>

        {/* K. AI insights */}
        <Section className="xl:col-span-12" collapseId="owner-insights" icon={Sparkles} title={t("AI business insights", "رؤى الأعمال الذكية")}
          description={t("Structured observations computed from the last 7 days across all branches. Simulated AI — no chatbot.", "ملاحظات منظمة محسوبة من آخر 7 أيام لكل الفروع. ذكاء اصطناعي محاكى — بدون محادثة.")}
          actions={<Button asChild variant="ghost" size="sm"><Link to="/owner/insights">{t("All insights", "كل الرؤى")}</Link></Button>}>
          {insights.length === 0 ? <EmptyState icon={Sparkles} title={t("Not enough data yet", "لا توجد بيانات كافية بعد")} /> : (
            <div className="grid gap-4 md:grid-cols-2">{pickInsights(insights).map((i, k) => <InsightCard key={i.id} insight={i} compact delay={k * 70} />)}</div>
          )}
        </Section>

        {/* L. Activity */}
        <Section className="xl:col-span-8" collapseId="owner-activity" icon={History} title={t("Recent activity", "النشاط الأخير")} description={branchName}>
          <Activity branchId={branchId} />
        </Section>

        <Section className="xl:col-span-4" collapseId="owner-branches" icon={Store} title={t("Branch performance", "أداء الفروع")} description={rangeLabel}
          info={t("Revenue per branch for the selected period. Tap a branch to filter the whole dashboard.", "إيراد كل فرع في الفترة المحددة. اضغط على فرع لتصفية اللوحة كاملة.")}>
          <ul className="space-y-2">
            {bp.map((b) => {
              const max = Math.max(1, ...bp.map((x) => x.sales));
              const active = branchId === b.branch.id;
              return (
                <li key={b.branch.id}>
                  <button type="button" onClick={() => demo.patchSession({ ownerBranchFilter: active ? "all" : b.branch.id })} aria-pressed={active}
                    className={cn("w-full rounded-xl border p-3 text-start transition-colors", active ? "border-secondary bg-chip/60" : "border-border hover:bg-muted/60")}>
                    <div className="flex items-center justify-between gap-2"><p className="truncate font-semibold">{L(b.branch.name)}</p><p className="num shrink-0 font-bold">{money(b.sales)}</p></div>
                    <p className="num mt-0.5 text-xs text-muted-foreground">{num(b.validOrders)} {t("orders", "طلب")} · {t("AOV", "متوسط")} {money(b.aov)}</p>
                    <Meter value={b.sales} max={max} className="mt-2 h-1.5" tone={active ? "espresso" : "coffee"} />
                  </button>
                </li>
              );
            })}
          </ul>
        </Section>
      </div>
    </>
  );
}

const STATUS_DOT: Record<string, string> = { pending: "bg-warning", accepted: "bg-info", preparing: "bg-secondary", ready: "bg-success", served: "bg-muted-foreground", rejected: "bg-danger" };
function StatusLabel({ status }: { status: string }) {
  const { t } = useI18n();
  const labels: Record<string, string> = {
    pending: t("Waiting", "بانتظار القبول"), accepted: t("Accepted", "مقبول"), preparing: t("Preparing", "قيد التحضير"),
    ready: t("Ready", "جاهز"), served: t("Served", "تم التقديم"), rejected: t("Rejected", "مرفوض"),
  };
  return <p className="mt-0.5 flex items-start gap-1.5 text-[11px] text-muted-foreground"><span className={cn("mt-1 size-1.5 shrink-0 rounded-full", STATUS_DOT[status])} /><span className="leading-tight">{labels[status]}</span></p>;
}

function SeriesSummary({ series, gran, xFmt }: { series: { t: number; sales: number; orders: number }[]; gran: Granularity; xFmt: (v: number) => string }) {
  const { t, money, num } = useI18n();
  const withSales = series.filter((p) => p.sales > 0);
  if (!withSales.length) return null;
  const best = withSales.reduce((a, b) => (b.sales > a.sales ? b : a));
  const avg = withSales.reduce((s, p) => s + p.sales, 0) / withSales.length;
  const unit = gran === "hour" ? t("hour", "ساعة") : gran === "week" ? t("week", "أسبوع") : t("day", "يوم");
  const cells = [
    { label: t(`Best ${unit}`, `أفضل ${unit}`), value: money(best.sales), sub: xFmt(best.t) },
    { label: t(`Average per active ${unit}`, `المتوسط لكل ${unit} نشط`), value: money(avg), sub: t(`${withSales.length} with sales`, `${withSales.length} بها مبيعات`) },
    { label: t("Orders in period", "طلبات الفترة"), value: num(series.reduce((s, p) => s + p.orders, 0)), sub: t("non-rejected", "غير مرفوضة") },
  ];
  return (
    <dl className="mt-4 grid grid-cols-1 gap-2 border-t border-border pt-4 sm:grid-cols-3">
      {cells.map((c) => (
        <div key={c.label} className="rounded-xl bg-muted/60 px-3 py-2.5">
          <dt className="text-xs text-muted-foreground">{c.label}</dt>
          <dd className="num text-base font-bold text-ink">{c.value}</dd>
          <dd className="num text-[11px] text-muted-foreground">{c.sub}</dd>
        </div>
      ))}
    </dl>
  );
}

function pickInsights<T extends { kind: string }>(all: T[]) {
  const order = ["product", "expiry", "branch", "leakage", "trend", "stock", "wifi"];
  return [...all].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind)).slice(0, 4);
}

function Row({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: "warning" }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted-foreground">{label}{sub && <span className="num ms-1 text-xs">({sub})</span>}</dt>
      <dd className={cn("num font-semibold", tone === "warning" && "text-warning")}>{value}</dd>
    </div>
  );
}

function LeakRow({ s }: { s: LeakageSignal }) {
  const { t, money, num } = useI18n();
  const meta: Record<LeakageSignal["id"], { title: string; basis: string }> = {
    served_unpaid: { title: t("Served, bill still open", "تم التقديم والفاتورة مفتوحة"), basis: t("Orders marked served whose bill has a remaining balance. Amount = remaining balance.", "طلبات تم تقديمها ولها رصيد متبقٍ في الفاتورة. المبلغ = الرصيد المتبقي.") },
    unconfirmed_cash: { title: t("Cash awaiting staff confirmation", "نقدي بانتظار تأكيد الفريق"), basis: t("Cash payment records still pending. They count as collected only once staff confirm them.", "سجلات دفع نقدي ما زالت معلقة. لا تُحتسب محصّلة إلا بعد تأكيد الفريق.") },
    failed_online: { title: t("Failed online attempts", "محاولات أونلاين فاشلة"), basis: t("Online payment records that failed. The guest may have paid another way afterwards.", "سجلات دفع أونلاين فشلت. ربما دفع الضيف بطريقة أخرى لاحقًا.") },
    rejected: { title: t("Rejected order value", "قيمة الطلبات المرفوضة"), basis: t("Orders the café declined (e.g. item unavailable). Excluded from revenue — context, not a loss.", "طلبات رفضها المقهى (مثل نفاد صنف). مستبعدة من الإيراد — للسياق وليست خسارة.") },
  };
  const m = meta[s.id];
  const flagged = s.count > 0;
  return (
    <li className={cn("flex items-center gap-3 rounded-xl border p-3", flagged ? "border-warning/30 bg-warning-soft/40" : "border-border")}>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1 text-sm font-semibold">{m.title}<InfoTip text={m.basis} /></p>
        <p className="num text-xs text-muted-foreground">{t("Count", "العدد")}: {num(s.count)} · {money(s.amount)}</p>
      </div>
      {flagged ? (
        <Button asChild variant="ghost" size="sm"><Link to={s.href as "/owner/orders"}>{t("Review", "مراجعة")}<ArrowRight className="flip-rtl" /></Link></Button>
      ) : <StatusBadge status="ready" label={t("Clear", "سليم")} />}
    </li>
  );
}

function Activity({ branchId }: { branchId?: string }) {
  const { t, L, money, num, relative } = useI18n();
  const { data, cafe } = useOwnerScope();
  const branchIds = new Set(data.branches.filter((b) => b.cafeId === cafe.id && (!branchId || b.id === branchId)).map((b) => b.id));
  const orders = data.orders.filter((o) => o.cafeId === cafe.id && branchIds.has(o.branchId)).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);
  const billOrder = new Map(data.orders.map((o) => [o.billId, o]));
  const payments = data.payments.filter((p) => { const o = billOrder.get(p.billId); return o && o.cafeId === cafe.id && branchIds.has(o.branchId); })
    .slice().sort((a, b) => (b.confirmedAt ?? b.createdAt).localeCompare(a.confirmedAt ?? a.createdAt)).slice(0, 6);
  const moves = data.movements.filter((mv) => branchIds.has(mv.branchId)).slice().sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);
  const changes = data.audit.filter((a) => a.scope === "tenant" && a.scopeId === cafe.id).slice().sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);
  const notes = data.notifications.filter((n) => n.audience === "owner" && (!n.scopeId || n.scopeId === cafe.id)).slice().sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);
  const item = (id: string) => data.inventory.find((i) => i.id === id);
  const li = "flex items-center gap-3 py-2.5 text-sm";
  const empty = <p className="py-6 text-center text-sm text-muted-foreground">{t("Nothing here yet.", "لا شيء هنا بعد.")}</p>;
  return (
    <Tabs defaultValue="orders">
      <div className="-mx-1 mb-2 overflow-x-auto px-1">
        <TabsList className="rounded-xl">
          <TabsTrigger value="orders">{t("Orders", "الطلبات")}</TabsTrigger>
          <TabsTrigger value="payments">{t("Payments", "المدفوعات")}</TabsTrigger>
          <TabsTrigger value="stock">{t("Stock", "المخزون")}</TabsTrigger>
          <TabsTrigger value="alerts">{t("Alerts", "التنبيهات")}</TabsTrigger>
          <TabsTrigger value="changes">{t("Changes", "التغييرات")}</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="orders">
        {orders.length ? <ul className="divide-y divide-border">{orders.map((o) => (
          <li key={o.id}><Link to="/owner/orders" search={{ order: o.id }} className={cn(li, "-mx-2 rounded-lg px-2 hover:bg-muted")}>
            <span className="num grid size-9 shrink-0 place-items-center rounded-lg bg-chip text-[11px] font-bold text-primary">#{o.number % 1000}</span>
            <div className="min-w-0 flex-1"><p className="truncate font-medium">{t("Order", "طلب")} <span className="num">#{o.number}</span> · {data.tables.find((x) => x.id === o.tableId)?.label} · {o.source === "qr" ? t("Guest QR", "QR ضيف") : t("Captain", "كابتن")}</p><p className="truncate text-xs text-muted-foreground">{L(data.branches.find((b) => b.id === o.branchId)?.name)} · {relative(o.createdAt)} · <span className="num">{money(o.total)}</span></p></div>
            <StatusBadge status={o.status} />
          </Link></li>
        ))}</ul> : empty}
        <ModuleLink to="/owner/orders" label={t("Open orders", "فتح الطلبات")} />
      </TabsContent>
      <TabsContent value="payments">
        {payments.length ? <ul className="divide-y divide-border">{payments.map((p) => {
          const o = billOrder.get(p.billId)!;
          return (
            <li key={p.id} className={li}>
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-chip text-secondary">{p.method === "cash" ? <Banknote className="size-4" /> : <CreditCard className="size-4" />}</span>
              <div className="min-w-0 flex-1"><p className="truncate font-medium">{p.method === "cash" ? t("Cash", "نقدي") : t("Online", "أونلاين")} · <span className="num">{money(p.amount)}</span></p><p className="truncate text-xs text-muted-foreground">{t("Order", "طلب")} <span className="num">#{o.number}</span> · {relative(p.confirmedAt ?? p.createdAt)}{p.confirmedBy ? ` · ${data.staff.find((x) => x.id === p.confirmedBy)?.name ?? p.confirmedBy}` : ""}</p></div>
              <StatusBadge status={p.status} label={p.status === "pending" ? t("Awaiting confirmation", "بانتظار التأكيد") : undefined} />
            </li>
          );
        })}</ul> : empty}
        <ModuleLink to="/owner/payments" label={t("Open payments", "فتح المدفوعات")} />
      </TabsContent>
      <TabsContent value="stock">
        {moves.length ? <ul className="divide-y divide-border">{moves.map((mv) => (
          <li key={mv.id} className={li}>
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-chip text-secondary"><Boxes className="size-4" /></span>
            <div className="min-w-0 flex-1"><p className="truncate font-medium">{L(item(mv.itemId)?.name)} · <span className="num" dir="ltr">{mv.qty > 0 ? "+" : ""}{num(mv.qty, 2)} {item(mv.itemId)?.unit}</span></p><p className="truncate text-xs text-muted-foreground">{mv.reason} · {mv.by} · {relative(mv.at)}</p></div>
            <StatusBadge status={mv.type} />
          </li>
        ))}</ul> : empty}
        <ModuleLink to="/owner/inventory" label={t("Open inventory", "فتح المخزون")} />
      </TabsContent>
      <TabsContent value="alerts">
        {notes.length ? <ul className="divide-y divide-border">{notes.map((n) => (
          <li key={n.id} className={li}>
            <span className={cn("size-2 shrink-0 rounded-full", n.read ? "bg-border" : "bg-secondary")} />
            <div className="min-w-0 flex-1"><p className="truncate font-medium">{L(n.title)}</p><p className="truncate text-xs text-muted-foreground">{L(n.body)} · {relative(n.at)}</p></div>
          </li>
        ))}</ul> : empty}
        <ModuleLink to="/owner/notifications" label={t("All notifications", "كل الإشعارات")} />
      </TabsContent>
      <TabsContent value="changes">
        {changes.length ? <ul className="divide-y divide-border">{changes.map((a) => (
          <li key={a.id} className={li}>
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"><History className="size-4" /></span>
            <div className="min-w-0 flex-1"><p className="truncate font-medium">{L(a.action)} · {a.target}</p><p className="truncate text-xs text-muted-foreground">{a.actor} · {relative(a.at)}</p></div>
          </li>
        ))}</ul> : empty}
      </TabsContent>
    </Tabs>
  );
}

function ModuleLink({ to, label }: { to: string; label: string }) {
  return (
    <div className="mt-2 flex justify-end">
      <Button asChild variant="link" size="sm" className="h-auto px-0"><Link to={to}>{label}<ArrowRight className="flip-rtl" /></Link></Button>
    </div>
  );
}
