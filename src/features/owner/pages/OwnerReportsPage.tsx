import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Section } from "@/shared/components/layouts/PageHeader";
import { StatCard } from "@/shared/components/ui/StatCard";
import { BarList, BarsChart, DonutChart, TrendChart } from "@/shared/components/ui/Charts";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { BranchFilter } from "../components/BranchFilter";
import { RangeTabs } from "../components/RangeTabs";
import { useOwnerScope, useRange } from "../hooks/scope";
import { downloadCsv } from "../utils/csv";
import { Button } from "@/shared/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { useI18n } from "@/i18n";
import { branchPerformance, hourlyTrend, inventoryAlerts, ordersIn, productPerformance, salesMetrics, salesTrend, statusOverview, stockLevel, wifiPerformance, billSummary } from "@/state/demo/selectors";
import { Banknote, ClipboardList, Coins, Receipt, XCircle } from "lucide-react";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { hasTenantPermission, resolveOptionalBranchId, toApiDateRange, useSelectedBranchFilter } from "@/backend/tenant/branch-context";
import { useTenantBranchesQuery, useTenantCafeProfileQuery, useTenantDashboardLeakageQuery, useTenantDashboardQuery, useTenantMeQuery } from "@/backend/query/use-api-queries";
import { ApiError } from "@/backend/errors/api-error";

export function OwnerReportsPage() {
  const isApi = resolveDomainSource("owner") === "api";
  if (isApi) return <ApiOwnerReports />;
  return <DemoOwnerReports />;
}

function ApiOwnerReports() {
  const { t, lang, money, num, pct, hourLabel } = useI18n();
  const slug = getActiveTenantSlug();
  const { key, setKey, range, custom, setCustom } = useRange("30d", "owner-reports-range");
  const [branchFilter] = useSelectedBranchFilter(slug);
  const meQ = useTenantMeQuery(slug, true);
  const canReadBranches = hasTenantPermission(meQ.data, "branches.read");
  const canReadProfile = hasTenantPermission(meQ.data, "cafe-profile.manage");
  const branchesQ = useTenantBranchesQuery(slug, canReadBranches);
  const profileQ = useTenantCafeProfileQuery(slug, canReadProfile);
  const apiRange = useMemo(() => toApiDateRange(range, profileQ.data?.timezone), [range, profileQ.data?.timezone]);
  const branches = useMemo(() => branchesQ.data?.items ?? [], [branchesQ.data?.items]);
  const apiBranchId = useMemo(
    () => meQ.data?.branchId ?? resolveOptionalBranchId(branchFilter, branches),
    [meQ.data?.branchId, branchFilter, branches],
  );
  const dashQ = useTenantDashboardQuery(slug, { ...apiRange, branchId: apiBranchId }, true);
  const leakageQ = useTenantDashboardLeakageQuery(slug, { ...apiRange, branchId: apiBranchId }, true);
  const errMsg = !slug
    ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
    : dashQ.error instanceof ApiError
      ? dashQ.error.toUserMessage(lang)
      : dashQ.isError
        ? t("Failed to load reports.", "تعذر تحميل التقارير.")
        : null;

  const d = dashQ.data;
  const leakage = leakageQ.data;
  const scopeLabel = apiBranchId ? (branches.find((b) => b.id === apiBranchId)?.name ?? apiBranchId) : t("All branches", "كل الفروع");
  const sales = Number(d?.metrics.sales ?? 0);
  const collected = Number(d?.metrics.collected ?? 0);
  const ordersCount = Number(d?.metrics.orders ?? 0);
  const aov = d?.metrics.averageOrderValue != null ? Number(d.metrics.averageOrderValue) : null;
  const cashPay = Number(d?.metrics.paymentSplit?.cash ?? 0);
  const onlinePay = Number(d?.metrics.paymentSplit?.online ?? 0);
  const peakData = (d?.metrics.peakHours ?? [])
    .map((p) => ({ hour: Number(p.hour), orders: Number(p.orders) }))
    .sort((a, b) => a.hour - b.hour);
  const bestBySales = (d?.metrics.bestSellersBySales ?? []).map((p) => ({
    label: p.name,
    value: Number(p.sales ?? 0),
    sub: `×${num(Number(p.quantity ?? 0))}`,
  }));
  const bestByQty = (d?.metrics.bestSellersByQuantity ?? []).map((p) => ({
    label: p.name,
    value: Number(p.quantity ?? 0),
    sub: money(Number(p.sales ?? 0)),
  }));
  const wifiRate = d?.metrics.wifiAttachRate?.rate != null ? Number(d.metrics.wifiAttachRate.rate) : null;

  const exportCsv = () => {
    if (!d) return;
    const rows: (string | number)[][] = [
      ["metric", "value"],
      ["from", apiRange.from],
      ["to", apiRange.to],
      ["branch", scopeLabel],
      ["sales_egp", sales],
      ["collected_egp", collected],
      ["orders", ordersCount],
      ["average_order_value_egp", aov ?? ""],
      ["cash_egp", cashPay],
      ["online_egp", onlinePay],
      ["wifi_attach_rate", wifiRate ?? ""],
    ];
    downloadCsv(`cafehub-report-${apiRange.from}-${apiRange.to}.csv`, rows);
    toast.success(t("Report exported", "تم تصدير التقرير"));
  };

  return (
    <>
      <PageHeader
        title={t("Reports", "التقارير")}
        description={<>{scopeLabel} · {apiRange.from} – {apiRange.to}</>}
        actions={
          <>
            <BranchFilter className="h-10 w-auto min-w-40 gap-2 rounded-xl" />
            <RangeTabs value={key} onChange={setKey} custom={custom} onCustom={setCustom} />
            <Button variant="outline" onClick={exportCsv} disabled={!d}><Download />{t("Export CSV", "تصدير CSV")}</Button>
          </>
        }
      />
      <ApiStatusBanner isLoading={dashQ.isLoading} errorMessage={errMsg} onRetry={() => void dashQ.refetch()} />
      {d && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={Coins} tone="dark" label={t("Gross sales", "إجمالي المبيعات")} value={sales} format={(n) => money(n)} />
            <StatCard icon={ClipboardList} label={t("Orders", "الطلبات")} value={ordersCount} format={(n) => num(n)} delay={60} />
            <StatCard icon={Receipt} label={t("Average order value", "متوسط قيمة الطلب")} value={aov ?? 0} format={(n) => (aov === null ? "—" : money(n))} delay={120} />
            <StatCard icon={Banknote} label={t("Collected", "المحصّل")} value={collected} format={(n) => money(n)} delay={180} />
          </div>
          <div className="grid gap-6 xl:grid-cols-2">
            <Section title={t("Orders by hour", "الطلبات حسب الساعة")}>
              {peakData.length ? (
                <BarsChart data={peakData} dataKey="orders" xKey="hour" fmt={(n) => num(n)} xFmt={(h) => hourLabel(Number(h))} />
              ) : (
                <p className="text-sm text-muted-foreground">{t("No hourly data in this range.", "لا توجد بيانات ساعات في هذه الفترة.")}</p>
              )}
            </Section>
            <Section title={t("Payment split", "توزيع المدفوعات")}>
              <DonutChart data={[{ name: t("Cash", "نقدي"), value: cashPay }, { name: t("Online", "أونلاين"), value: onlinePay }]} fmt={(n) => money(n)} />
            </Section>
          </div>
          <div className="grid gap-6 xl:grid-cols-2">
            <Section title={t("Best sellers by sales", "الأكثر مبيعًا بالقيمة")}>
              {bestBySales.length ? <BarList items={bestBySales} fmt={(n) => money(n)} /> : <p className="text-sm text-muted-foreground">{t("No product sales in this range.", "لا مبيعات أصناف في هذه الفترة.")}</p>}
            </Section>
            <Section title={t("Best sellers by quantity", "الأكثر مبيعًا بالكمية")}>
              {bestByQty.length ? <BarList items={bestByQty} fmt={(n) => num(n)} /> : <p className="text-sm text-muted-foreground">{t("No product sales in this range.", "لا مبيعات أصناف في هذه الفترة.")}</p>}
            </Section>
          </div>
          <div className="grid gap-6 xl:grid-cols-2">
            <Section title={t("WiFi attach rate", "معدل إرفاق الواي فاي")}>
              <p className="num text-4xl font-bold">{wifiRate !== null ? pct(wifiRate <= 1 ? wifiRate * 100 : wifiRate) : "—"}</p>
              {d.metrics.wifiAttachRate?.reason && <p className="mt-1 text-sm text-muted-foreground">{d.metrics.wifiAttachRate.reason}</p>}
            </Section>
            <Section title={t("Leakage signals", "إشارات التسرب")}>
              {leakage?.signals?.length ? (
                <ul className="divide-y text-sm">
                  {leakage.signals.map((sig) => (
                    <li key={sig.key} className="flex items-center justify-between py-2">
                      <span className="font-medium">{sig.key}</span>
                      <span className="num font-semibold">{num(Number(sig.count))} · {money(Number(sig.value))}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">{t("No leakage signals in this range.", "لا توجد إشارات تسرب في هذه الفترة.")}</p>
              )}
            </Section>
          </div>
        </div>
      )}
    </>
  );
}

function DemoOwnerReports() {
  const { t, L, money, num, pct, dateTime, dayMonth, hourLabel } = useI18n();
  const { data, cafe, branchId, branches } = useOwnerScope();
  const { key, setKey, range, custom, setCustom } = useRange("30d", "owner-reports-range");
  const [tab, setTab] = useState("sales");
  const m = useMemo(() => salesMetrics(data, cafe.id, range, branchId), [data, cafe.id, range, branchId]);
  const trend = useMemo(() => salesTrend(data, cafe.id, range, branchId), [data, cafe.id, range, branchId]);
  const hourly = useMemo(() => hourlyTrend(data, cafe.id, range, branchId), [data, cafe.id, range, branchId]);
  const prods = useMemo(() => productPerformance(data, cafe.id, range, branchId), [data, cafe.id, range, branchId]);
  const bp = useMemo(() => branchPerformance(data, cafe.id, range), [data, cafe.id, range]);
  const wifi = useMemo(() => wifiPerformance(data, cafe.id, range, branchId), [data, cafe.id, range, branchId]);
  const orders = useMemo(() => ordersIn(data, cafe.id, range, branchId), [data, cafe.id, range, branchId]);
  const scopeLabel = branchId ? L(branches.find((b) => b.id === branchId)?.name) : t("All branches", "كل الفروع");
  const dfmt = (d: string | number) => dayMonth(d);

  const exportCsv = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    let rows: (string | number)[][] = [];
    if (tab === "sales") rows = [["date", "gross_sales_egp", "orders"], ...trend.map((d) => [d.date, d.sales, d.orders])];
    if (tab === "orders" || tab === "payments") rows = [["order", "created", "branch", "table", "source", "status", "total_egp", "paid_egp", "settlement"], ...orders.map((o) => { const s = billSummary(data, o.billId)!; return [o.number, o.createdAt, data.branches.find((b) => b.id === o.branchId)?.name.en ?? "", data.tables.find((x) => x.id === o.tableId)?.label ?? "", o.source, o.status, o.total, s.paid, s.mode ?? "unpaid"]; })];
    if (tab === "products") rows = [["product", "qty", "sales_egp"], ...prods.map((p) => [p.name.en, p.qty, p.sales])];
    if (tab === "branches") rows = [["branch", "orders", "gross_sales_egp", "aov_egp", "collected_egp"], ...bp.map((b) => [b.branch.name.en, b.validOrders, b.sales, Math.round(b.aov), b.collected])];
    if (tab === "wifi") rows = [["package", "sold", "sales_egp"], ...wifi.map((w) => [w.name.en, w.count, w.sales])];
    if (tab === "inventory") rows = [["item", "branch", "on_hand", "unit", "threshold"], ...data.inventory.filter((i) => i.cafeId === cafe.id).flatMap((i) => branches.filter((b) => !branchId || b.id === branchId).map((b) => [i.name.en, b.name.en, stockLevel(data, i.id, b.id), i.unit, i.threshold]))];
    downloadCsv(`cafehub-${tab}-${key}-${stamp}.csv`, rows);
    toast.success(t(`Exported ${rows.length - 1} rows`, `تم تصدير ${rows.length - 1} صف`));
  };

  return (
    <>
      <PageHeader title={t("Reports", "التقارير")} description={<>{scopeLabel} · {t("Sales are gross order totals, not net profit.", "المبيعات هي إجمالي قيم الطلبات وليست صافي الربح.")}</>}
        actions={<><RangeTabs value={key} onChange={setKey} custom={custom} onCustom={setCustom} /><Button variant="outline" onClick={exportCsv}><Download />{t("Export CSV", "تصدير CSV")}</Button></>} />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Coins} tone="dark" label={t("Gross sales", "إجمالي المبيعات")} value={m.sales} format={(n) => money(n)} />
        <StatCard icon={ClipboardList} label={t("Orders", "الطلبات")} value={m.validOrders} format={(n) => num(n)} delay={60} />
        <StatCard icon={Receipt} label={t("Average order value", "متوسط قيمة الطلب")} value={m.aov} format={(n) => money(n)} delay={120} />
        <StatCard icon={Banknote} label={t("Collected", "المحصّل")} value={m.collected} format={(n) => money(n)} delay={180} />
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <div className="mb-4 overflow-x-auto"><TabsList>
          {[["sales", t("Sales", "المبيعات")], ["orders", t("Orders", "الطلبات")], ["payments", t("Payments", "المدفوعات")], ["products", t("Products", "المنتجات")], ["branches", t("Branches", "الفروع")], ["wifi", "WiFi"], ["inventory", t("Inventory", "المخزون")]].map(([v, l]) => <TabsTrigger key={v} value={v}>{l}</TabsTrigger>)}
        </TabsList></div>
        <TabsContent value="sales" className="grid gap-6 xl:grid-cols-2">
          <Section title={t("Daily gross sales", "المبيعات اليومية")}><TrendChart data={trend} dataKey="sales" xKey="date" fmt={(n) => money(n)} xFmt={dfmt} /></Section>
          <Section title={t("Orders by hour", "الطلبات حسب الساعة")}><BarsChart data={hourly} dataKey="orders" xKey="hour" fmt={(n) => num(n)} xFmt={(h) => hourLabel(Number(h))} /></Section>
        </TabsContent>
        <TabsContent value="orders" className="grid gap-6 xl:grid-cols-3">
          <Section title={t("Order states", "حالات الطلبات")}><ul className="space-y-2">{statusOverview(orders).map((s) => <li key={s.status} className="flex items-center justify-between rounded-xl bg-muted px-3 py-2"><StatusBadge status={s.status} /><span className="num font-bold">{num(s.count)}</span></li>)}</ul></Section>
          <Section title={t("Order source", "مصدر الطلب")}><DonutChart data={[{ name: t("Guest QR", "QR ضيف"), value: orders.filter((o) => o.source === "qr").length }, { name: t("Captain-assisted", "بمساعدة الكابتن"), value: orders.filter((o) => o.source === "captain").length }]} fmt={(n) => num(n)} /></Section>
          <Section title={t("Rejections", "الرفض")}><div className="flex items-center gap-3"><XCircle className="size-8 text-destructive" /><div><p className="num text-2xl font-bold">{num(m.rejected)}</p><p className="text-sm text-muted-foreground">{pct(m.orders ? (m.rejected / m.orders) * 100 : 0)} {t("of submitted orders", "من الطلبات المرسلة")}</p></div></div></Section>
        </TabsContent>
        <TabsContent value="payments" className="grid gap-6 xl:grid-cols-2">
          <Section title={t("Confirmed by method", "المؤكد حسب الطريقة")}><DonutChart data={[{ name: t("Cash", "نقدي"), value: m.cash }, { name: t("Online", "أونلاين"), value: m.online }]} fmt={(n) => money(n)} /></Section>
          <Section title={t("Bill settlement", "تسوية الفواتير")}>
            <ul className="space-y-2 text-sm">
              {[["cash", m.cashBills], ["online", m.onlineBills], ["hybrid", m.hybridBills], ["unpaid", m.unpaidBills]].map(([k, v]) => <li key={k as string} className="flex items-center justify-between rounded-xl bg-muted px-3 py-2.5"><StatusBadge status={k as string} /><span className="num font-bold">{num(v as number)} {t("bills", "فاتورة")}</span></li>)}
              <li className="flex items-center justify-between px-3 pt-2"><span className="text-muted-foreground">{t("Outstanding", "المستحق")}</span><span className="num font-bold">{money(m.outstanding)}</span></li>
            </ul>
          </Section>
          <Section className="xl:col-span-2" title={t("Latest payments", "آخر المدفوعات")}>
            <ul className="divide-y text-sm">
              {data.payments.filter((p) => orders.some((o) => o.billId === p.billId)).slice(-10).reverse().map((p) => <li key={p.id} className="flex flex-wrap items-center gap-3 py-2"><StatusBadge status={p.method} /><span className="num font-semibold">{money(p.amount)}</span><span className="text-xs text-muted-foreground">#{data.orders.find((o) => o.billId === p.billId)?.number} · {dateTime(p.createdAt)}</span><span className="ms-auto"><StatusBadge status={p.status === "pending" ? "pay_pending" : p.status} /></span></li>)}
            </ul>
          </Section>
        </TabsContent>
        <TabsContent value="products" className="grid gap-6 xl:grid-cols-2">
          <Section title={t("Top by sales", "الأعلى مبيعًا")}><BarList items={prods.slice(0, 8).map((p) => ({ label: L(p.name), value: p.sales, sub: `×${p.qty}` }))} fmt={(n) => money(n)} /></Section>
          <Section title={t("Slow movers", "الأقل حركة")}><BarList items={prods.slice(-6).reverse().map((p) => ({ label: L(p.name), value: p.sales, sub: `×${p.qty}` }))} fmt={(n) => money(n)} /></Section>
        </TabsContent>
        <TabsContent value="branches">
          <Section title={t("Branch comparison", "مقارنة الفروع")}>
            <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-sm"><thead className="text-xs text-muted-foreground"><tr><th className="p-2 text-start">{t("Branch", "الفرع")}</th><th className="p-2 text-start">{t("Orders", "الطلبات")}</th><th className="p-2 text-start">{t("Gross sales", "إجمالي المبيعات")}</th><th className="p-2 text-start">{t("AOV", "المتوسط")}</th><th className="p-2 text-start">{t("Collected", "المحصّل")}</th><th className="p-2 text-start">WiFi</th></tr></thead>
              <tbody>{bp.map((b) => <tr key={b.branch.id} className="border-t"><td className="p-2 font-semibold">{L(b.branch.name)}</td><td className="num p-2">{num(b.validOrders)}</td><td className="num p-2">{money(b.sales)}</td><td className="num p-2">{money(b.aov)}</td><td className="num p-2">{money(b.collected)}</td><td className="num p-2">{pct(b.wifiAttachRate)}</td></tr>)}</tbody></table></div>
          </Section>
        </TabsContent>
        <TabsContent value="wifi" className="grid gap-6 xl:grid-cols-2">
          <Section title={t("Packages sold", "الباقات المباعة")}>{wifi.length ? <BarList items={wifi.map((w) => ({ label: L(w.name), value: w.sales, sub: `×${w.count}` }))} fmt={(n) => money(n)} /> : <p className="text-sm text-muted-foreground">{t("No WiFi sales in this period.", "لا مبيعات واي فاي في هذه الفترة.")}</p>}</Section>
          <Section title={t("Attach rate", "نسبة الإرفاق")}><p className="num text-4xl font-bold">{pct(m.wifiAttachRate)}</p><p className="text-sm text-muted-foreground">{t("of orders included a WiFi package", "من الطلبات تضمنت باقة واي فاي")}</p></Section>
        </TabsContent>
        <TabsContent value="inventory">
          <Section title={t("Stock & alerts", "المخزون والتنبيهات")}>
            <ul className="divide-y text-sm">{inventoryAlerts(data, cafe.id, branchId).map((a, i) => <li key={i} className="flex items-center gap-3 py-2"><StatusBadge status={a.kind} /><span className="font-semibold">{L(a.name)}</span><span className="text-xs text-muted-foreground">{L(data.branches.find((b) => b.id === a.branchId)?.name)}</span><span className="num ms-auto">{a.qty} {a.unit}</span></li>)}</ul>
          </Section>
        </TabsContent>
      </Tabs>
    </>
  );
}
