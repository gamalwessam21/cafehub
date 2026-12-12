import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Section } from "@/shared/components/layouts/PageHeader";
import { StatCard } from "@/shared/components/ui/StatCard";
import { BarList, BarsChart, DonutChart, TrendChart } from "@/shared/components/ui/Charts";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { RangeTabs } from "../components/RangeTabs";
import { useOwnerScope, useRange } from "../hooks/scope";
import { downloadCsv } from "../utils/csv";
import { Button } from "@/shared/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { useI18n } from "@/i18n";
import { branchPerformance, hourlyTrend, inventoryAlerts, ordersIn, productPerformance, salesMetrics, salesTrend, statusOverview, stockLevel, wifiPerformance, billSummary } from "@/state/demo/selectors";
import { Banknote, ClipboardList, Coins, Receipt, XCircle } from "lucide-react";

export function OwnerReportsPage() {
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
