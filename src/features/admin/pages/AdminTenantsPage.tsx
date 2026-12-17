import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Building2 } from "lucide-react";
import { PageHeader } from "@/shared/components/layouts/PageHeader";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { SearchInput } from "@/shared/components/ui/SearchInput";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { useI18n } from "@/i18n";
import { useData } from "@/state/demo/hooks";
import { DEMO } from "@/state/demo/config";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { useAdminOnboardingRequestsQuery } from "@/backend/query/use-api-queries";
import { ApiError } from "@/backend/errors/api-error";

export function AdminTenantsPage() {
  const { t, L, date, lang } = useI18n();
  const data = useData();
  const isApi = resolveDomainSource("admin") === "api";
  const reqQ = useAdminOnboardingRequestsQuery(isApi);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [plan, setPlan] = useState("all");

  if (isApi) {
    const errMsg = reqQ.error instanceof ApiError ? reqQ.error.toUserMessage(lang) : reqQ.isError ? t("Failed to load tenants.", "تعذر تحميل المستأجرين.") : null;
    const approved = (reqQ.data?.items ?? []).filter((r) => /approved|active|provisioned/i.test(String(r.state)));
    const filtered = approved.filter((r) => !q || `${r.cafeName} ${r.ownerFullName} ${r.tenantSlug} ${r.ownerEmail}`.toLowerCase().includes(q.toLowerCase()));
    return (
      <>
        <PageHeader title={t("Tenant directory", "دليل المستأجرين")} description={t("Approved café workspaces synced from CafeHub backend.", "مساحات عمل المقاهي المعتمدة من خادم CafeHub.")} />
        <ApiStatusBanner isLoading={reqQ.isLoading} errorMessage={errMsg} onRetry={() => void reqQ.refetch()} />
        <div className="mb-4"><SearchInput value={q} onChange={setQ} placeholder={t("Search tenants…", "ابحث في المستأجرين…")} /></div>
        {!reqQ.isLoading && !reqQ.isError && filtered.length === 0 ? (
          <EmptyState icon={Building2} title={t("No provisioned tenants found", "لا يوجد مستأجرون مفعّلون")} />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((r) => (
              <li key={r.requestId} className="surface-card p-5">
                <div className="flex items-start gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-espresso-gradient text-lg font-bold text-sand">{r.cafeName.charAt(0)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{r.cafeName}</p>
                    <p className="truncate text-xs text-muted-foreground" dir="ltr">{r.tenantSlug} · {r.ownerEmail}</p>
                    <div className="mt-2"><StatusBadge status={String(r.state)} /></div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </>
    );
  }
  const list = useMemo(() => data.tenants.filter((x) => (status === "all" || x.status === status || x.subscriptionStatus === status) && (plan === "all" || x.planId === plan) && (!q || `${x.name} ${x.ownerName} ${x.city} ${x.email}`.toLowerCase().includes(q.toLowerCase()))), [data.tenants, q, status, plan]);
  return (
    <>
      <PageHeader title={t("Tenant directory", "دليل المستأجرين")} description={t("Each tenant is an isolated café environment with its own database.", "كل مستأجر بيئة مقهى مستقلة بقاعدة بيانات خاصة.")} />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <SearchInput value={q} onChange={setQ} placeholder={t("Search tenants…", "ابحث في المستأجرين…")} />
        <Select value={status} onValueChange={setStatus}><SelectTrigger className="sm:w-48"><SelectValue /></SelectTrigger><SelectContent>
          <SelectItem value="all">{t("All statuses", "كل الحالات")}</SelectItem><SelectItem value="active">{t("Active", "نشط")}</SelectItem><SelectItem value="suspended">{t("Suspended", "معلّق")}</SelectItem><SelectItem value="past_due">{t("Past due", "متأخر السداد")}</SelectItem>
        </SelectContent></Select>
        <Select value={plan} onValueChange={setPlan}><SelectTrigger className="sm:w-48"><SelectValue /></SelectTrigger><SelectContent>
          <SelectItem value="all">{t("All plans", "كل الباقات")}</SelectItem>{DEMO.plans.map((p) => <SelectItem key={p.id} value={p.id}>{L(p.name)}</SelectItem>)}
        </SelectContent></Select>
      </div>
      {list.length === 0 ? <EmptyState icon={Building2} title={t("No tenants match", "لا يوجد مستأجرون مطابقون")} /> : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((x, i) => {
            const branches = data.branches.filter((b) => b.cafeId === x.cafeId).length;
            return (
              <li key={x.id} className="row-in" style={{ animationDelay: `${i * 40}ms` }}>
                <Link to="/admin/tenants/$id" params={{ id: x.id }} className="hover-lift surface-card block p-5">
                  <div className="flex items-start gap-3">
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-espresso-gradient text-lg font-bold text-sand">{x.name.charAt(0)}</span>
                    <div className="min-w-0 flex-1"><p className="truncate font-bold">{x.name}</p><p className="text-xs text-muted-foreground">{x.ownerName} · {x.city}</p></div>
                    <StatusBadge status={x.status} />
                  </div>
                  <dl className="mt-4 grid grid-cols-3 gap-2 text-xs">
                    <div><dt className="text-muted-foreground">{t("Plan", "الباقة")}</dt><dd className="font-semibold">{L(DEMO.plans.find((p) => p.id === x.planId)?.name)}</dd></div>
                    <div><dt className="text-muted-foreground">{t("Branches", "الفروع")}</dt><dd className="num font-semibold">{branches}</dd></div>
                    <div><dt className="text-muted-foreground">{t("Since", "منذ")}</dt><dd className="font-semibold">{date(x.createdAt, "short")}</dd></div>
                  </dl>
                  <div className="mt-3"><StatusBadge status={x.subscriptionStatus} label={`${t("Subscription", "الاشتراك")}: ${t(x.subscriptionStatus === "active" ? "Active" : x.subscriptionStatus === "past_due" ? "Past due" : "Cancelled", x.subscriptionStatus === "active" ? "نشط" : x.subscriptionStatus === "past_due" ? "متأخر" : "ملغي")}`} /></div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
