import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, CreditCard, Wallet } from "lucide-react";
import { PageHeader, Section } from "@/shared/components/layouts/PageHeader";
import { StatCard } from "@/shared/components/ui/StatCard";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { Pager, usePaged } from "@/shared/components/ui/Pager";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { useI18n } from "@/i18n";
import { useData } from "@/state/demo/hooks";
import { DEMO } from "@/state/demo/config";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { useAdminPlansQuery } from "@/backend/query/use-api-queries";
import { adaptApiPlan } from "@/backend/adapters/domain-adapters";
import { ApiError } from "@/backend/errors/api-error";

export function AdminSubscriptionsPage() {
  const { t, L, money, num, dateTime, lang } = useI18n();
  const data = useData();
  const isApi = resolveDomainSource("admin") === "api";
  const plansQuery = useAdminPlansQuery(isApi);
  const [tab, setTab] = useState("all");
  const [page, setPage] = useState(1);

  if (isApi) {
    const apiPlans = (plansQuery.data?.items ?? []).map(adaptApiPlan);
    const errMsg = plansQuery.error instanceof ApiError ? plansQuery.error.toUserMessage(lang) : plansQuery.isError ? t("Could not load plans.", "تعذر تحميل الباقات.") : null;
    return (
      <>
        <PageHeader title={t("Subscriptions", "الاشتراكات")} description={t("Platform plans synced from CafeHub backend.", "باقات المنصة المتزامنة مع خادم CafeHub.")} />
        <ApiStatusBanner isLoading={plansQuery.isLoading} errorMessage={errMsg} onRetry={() => void plansQuery.refetch()} />
        <Section title={t("Platform plans", "باقات المنصة")}>
          <ul className="space-y-3">
            {apiPlans.map((pl) => (
              <li key={pl.id} className="flex items-center justify-between rounded-xl bg-muted px-4 py-3">
                <span className="font-semibold">{pl.name} <span className="text-xs text-muted-foreground">({pl.key})</span></span>
                <span className="num text-sm text-muted-foreground">{pl.latestPrice != null ? `${pl.latestPrice} ${pl.currency}${pl.period ? `/${pl.period}` : ""}` : "—"}</span>
              </li>
            ))}
          </ul>
        </Section>
      </>
    );
  }
  const all = useMemo(() => [
    ...data.tenants.flatMap((x) => x.payments.map((p) => ({ ...p, who: x.name, link: { to: "/admin/tenants/$id", id: x.id } }))),
    ...data.requests.filter((r) => !r.tenantId).flatMap((r) => r.payments.map((p) => ({ ...p, who: r.cafeName, link: { to: "/admin/requests/$id", id: r.id } }))),
  ].sort((a, b) => b.at.localeCompare(a.at)), [data.tenants, data.requests]);
  const list = all.filter((p) => tab === "all" || p.status === tab);
  const { rows, pages, page: p } = usePaged(list, page, 10);
  const collected = all.filter((x) => x.status === "paid").reduce((s, x) => s + x.amount, 0);
  return (
    <>
      <PageHeader title={t("Subscriptions", "الاشتراكات")} description={t("Platform subscription payments are kept separate from café bill payments.", "مدفوعات اشتراك المنصة منفصلة عن مدفوعات فواتير المقاهي.")} />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Wallet} label={t("Collected (all time, demo)", "المحصّل (الإجمالي، تجريبي)")} value={collected} format={(n) => money(n)} tone="dark" />
        <StatCard icon={CreditCard} label={t("Active subscriptions", "الاشتراكات النشطة")} value={data.tenants.filter((x) => x.subscriptionStatus === "active").length} format={(n) => num(n)} />
        <StatCard icon={AlertTriangle} label={t("Past due", "متأخر السداد")} value={data.tenants.filter((x) => x.subscriptionStatus === "past_due").length} format={(n) => num(n)} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Section title={t("By plan", "حسب الباقة")}>
          <ul className="space-y-3">
            {DEMO.plans.map((pl) => {
              const ts = data.tenants.filter((x) => x.planId === pl.id);
              return <li key={pl.id} className="flex items-center justify-between rounded-xl bg-muted px-4 py-3"><span className="font-semibold">{L(pl.name)}</span><span className="num text-sm text-muted-foreground">{ts.length} · {money(pl.monthlyPrice)}/{t("mo", "شهر")}</span></li>;
            })}
          </ul>
          <ul className="mt-5 space-y-2 text-sm">
            {data.tenants.filter((x) => x.subscriptionStatus !== "active").map((x) => (
              <li key={x.id} className="flex items-center justify-between"><Link to="/admin/tenants/$id" params={{ id: x.id }} className="font-semibold hover:text-secondary">{x.name}</Link><StatusBadge status={x.subscriptionStatus} /></li>
            ))}
          </ul>
        </Section>
        <Section className="xl:col-span-2" title={t("Payment history", "سجل المدفوعات")} actions={
          <Tabs value={tab} onValueChange={(v) => { setTab(v); setPage(1); }}><TabsList className="rounded-xl"><TabsTrigger value="all">{t("All", "الكل")}</TabsTrigger><TabsTrigger value="paid">{t("Paid", "مدفوع")}</TabsTrigger><TabsTrigger value="failed">{t("Failed", "فشل")}</TabsTrigger><TabsTrigger value="refunded">{t("Refunded", "مسترد")}</TabsTrigger></TabsList></Tabs>
        }>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>{t("Reference", "المرجع")}</TableHead><TableHead>{t("Café", "المقهى")}</TableHead><TableHead>{t("Date", "التاريخ")}</TableHead><TableHead className="text-end">{t("Amount", "المبلغ")}</TableHead><TableHead>{t("Status", "الحالة")}</TableHead></TableRow></TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs" dir="ltr">{r.reference}</TableCell>
                    <TableCell className="font-semibold">{r.who}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{dateTime(r.at)}</TableCell>
                    <TableCell className="num text-end font-semibold">{money(r.amount)}</TableCell>
                    <TableCell><StatusBadge status={r.status === "pending" ? "pay_pending" : r.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Pager page={p} pages={pages} total={list.length} onPage={setPage} />
        </Section>
      </div>
    </>
  );
}
