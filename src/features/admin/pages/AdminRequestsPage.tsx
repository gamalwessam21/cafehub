import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Inbox } from "lucide-react";
import { PageHeader } from "@/shared/components/layouts/PageHeader";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { SearchInput } from "@/shared/components/ui/SearchInput";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { Pager, usePaged } from "@/shared/components/ui/Pager";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { useI18n } from "@/i18n";
import { useData } from "@/state/demo/hooks";
import { DEMO, planPrice } from "@/state/demo/config";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { useAdminOnboardingRequestsQuery } from "@/backend/query/use-api-queries";
import { adaptApiOnboardingItem } from "@/backend/adapters/domain-adapters";
import { ApiError } from "@/backend/errors/api-error";

export function AdminRequestsPage() {
  const { t, L, money, dateTime, lang } = useI18n();
  const data = useData();
  const isApi = resolveDomainSource("admin") === "api";
  const apiQuery = useAdminOnboardingRequestsQuery(isApi);
  const [tab, setTab] = useState("awaiting_review");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  if (isApi) {
    const apiItems = (apiQuery.data?.items ?? []).map(adaptApiOnboardingItem);
    const filtered = apiItems.filter((r) => !q || `${r.cafeName} ${r.ownerName} ${r.email} ${r.tenantSlug}`.toLowerCase().includes(q.toLowerCase()));
    const errMsg = apiQuery.error instanceof ApiError ? apiQuery.error.toUserMessage(lang) : apiQuery.isError ? t("Failed to load onboarding requests.", "تعذر تحميل طلبات الانضمام.") : null;
    return (
      <>
        <PageHeader title={t("Onboarding requests", "طلبات الانضمام")} description={t("Paid registrations must be reviewed before any tenant is created.", "يجب مراجعة التسجيلات المدفوعة قبل إنشاء أي مستأجر.")} />
        <ApiStatusBanner isLoading={apiQuery.isLoading} errorMessage={errMsg} onRetry={() => void apiQuery.refetch()} />
        <div className="mb-4"><SearchInput value={q} onChange={(v) => setQ(v)} placeholder={t("Search café, owner, slug…", "ابحث بالمقهى أو المالك…")} /></div>
        {!apiQuery.isLoading && !apiQuery.isError && filtered.length === 0 ? (
          <EmptyState icon={Inbox} title={t("No onboarding requests", "لا توجد طلبات انضمام")} />
        ) : (
          <div className="surface-card overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>{t("Café", "المقهى")}</TableHead><TableHead>{t("Owner", "المالك")}</TableHead><TableHead>{t("Slug", "المعرف")}</TableHead><TableHead>{t("Status", "الحالة")}</TableHead><TableHead>{t("Submitted", "التاريخ")}</TableHead></TableRow></TableHeader>
              <TableBody>
                {filtered.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-semibold"><Link to="/admin/requests/$id" params={{ id: r.id }} className="hover:underline">{r.cafeName}</Link></TableCell>
                    <TableCell>{r.ownerName}</TableCell>
                    <TableCell dir="ltr">{r.tenantSlug}</TableCell>
                    <TableCell><StatusBadge status={r.state} /></TableCell>
                    <TableCell className="text-xs text-muted-foreground">{dateTime(r.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </>
    );
  }
  const list = useMemo(
    () => data.requests
      .filter((r) => tab === "all" || r.review === tab)
      .filter((r) => !q || `${r.cafeName} ${r.ownerName} ${r.email} ${r.city}`.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [data.requests, tab, q],
  );
  const { rows, pages, page: p } = usePaged(list, page, 8);
  const count = (k: string) => data.requests.filter((r) => k === "all" || r.review === k).length;
  const tabs = [["awaiting_review", t("Awaiting review", "بانتظار المراجعة")], ["approved", t("Approved", "معتمد")], ["rejected", t("Rejected", "مرفوض")], ["awaiting_payment", t("Unpaid", "غير مدفوع")], ["all", t("All", "الكل")]];
  return (
    <>
      <PageHeader title={t("Onboarding requests", "طلبات الانضمام")} description={t("Paid registrations must be reviewed before any tenant is created.", "يجب مراجعة التسجيلات المدفوعة قبل إنشاء أي مستأجر.")} />
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={tab} onValueChange={(v) => { setTab(v); setPage(1); }}>
          <TabsList className="h-auto flex-wrap rounded-xl bg-muted p-1">
            {tabs.map(([k, l]) => <TabsTrigger key={k} value={k} className="rounded-lg data-[state=active]:shadow-card">{l} <span className="num ms-1.5 text-xs text-muted-foreground">{count(k)}</span></TabsTrigger>)}
          </TabsList>
        </Tabs>
        <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder={t("Search café, owner, city…", "ابحث بالمقهى أو المالك أو المدينة…")} />
      </div>
      {rows.length === 0 ? (
        <EmptyState icon={Inbox} title={t("No requests here", "لا توجد طلبات")} description={t("Try another tab or clear the search.", "جرّب تبويبًا آخر أو امسح البحث.")} />
      ) : (
        <div className="surface-card overflow-hidden">
          <Table className="hidden md:table">
            <TableHeader><TableRow><TableHead>{t("Café", "المقهى")}</TableHead><TableHead>{t("Plan", "الباقة")}</TableHead><TableHead>{t("Payment", "الدفع")}</TableHead><TableHead>{t("Review", "المراجعة")}</TableHead><TableHead>{t("Provisioning", "التجهيز")}</TableHead><TableHead>{t("Submitted", "التقديم")}</TableHead></TableRow></TableHeader>
            <TableBody>
              {rows.map((r) => {
                const pay = r.payments[r.payments.length - 1];
                return (
                  <TableRow key={r.id} className="row-in cursor-pointer">
                    <TableCell><Link to="/admin/requests/$id" params={{ id: r.id }} className="font-semibold hover:text-secondary">{r.cafeName}</Link><p className="text-xs text-muted-foreground">{r.ownerName} · {r.city}</p></TableCell>
                    <TableCell>{L(DEMO.plans.find((x) => x.id === r.planId)?.name)}<p className="num text-xs text-muted-foreground">{money(planPrice(r.planId, r.billing))}</p></TableCell>
                    <TableCell><StatusBadge status={pay ? (pay.status === "pending" ? "pay_pending" : pay.status) : "pay_pending"} /></TableCell>
                    <TableCell><StatusBadge status={r.review} /></TableCell>
                    <TableCell><StatusBadge status={r.provisioning === "queued" ? "queued_prov" : r.provisioning} /></TableCell>
                    <TableCell className="text-xs text-muted-foreground">{dateTime(r.createdAt)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <ul className="divide-y md:hidden">
            {rows.map((r) => (
              <li key={r.id}><Link to="/admin/requests/$id" params={{ id: r.id }} className="block p-4 hover:bg-muted">
                <div className="flex items-center justify-between gap-2"><p className="font-semibold">{r.cafeName}</p><StatusBadge status={r.review} /></div>
                <p className="mt-1 text-xs text-muted-foreground">{r.ownerName} · {L(DEMO.plans.find((x) => x.id === r.planId)?.name)} · {dateTime(r.createdAt)}</p>
              </Link></li>
            ))}
          </ul>
        </div>
      )}
      <Pager page={p} pages={pages} total={list.length} onPage={setPage} />
    </>
  );
}
