import { Link } from "@tanstack/react-router";
import { Loader2, Play, RotateCcw, Rocket } from "lucide-react";
import { PageHeader } from "@/shared/components/layouts/PageHeader";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { Button } from "@/shared/components/ui/button";
import { Progress } from "@/shared/components/ui/progress";
import { useI18n } from "@/i18n";
import { useData } from "@/state/demo/hooks";
import { demo } from "@/state/demo/store";
import { DEMO } from "@/state/demo/config";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { useAdminOnboardingRequestsQuery } from "@/backend/query/use-api-queries";
import { ApiError } from "@/backend/errors/api-error";

export function AdminProvisioningPage() {
  const { t, L, relative, lang } = useI18n();
  const data = useData();
  const isApi = resolveDomainSource("admin") === "api";
  const reqQ = useAdminOnboardingRequestsQuery(isApi);

  if (isApi) {
    const errMsg = reqQ.error instanceof ApiError ? reqQ.error.toUserMessage(lang) : reqQ.isError ? t("Failed to load provisioning queue.", "تعذر تحميل قائمة التجهيز.") : null;
    const items = reqQ.data?.items ?? [];
    return (
      <>
        <PageHeader title={t("Provisioning queue", "قائمة التجهيز")} description={t("Live onboarding requests from CafeHub backend.", "طلبات الانضمام المباشرة من خادم CafeHub.")} />
        <ApiStatusBanner isLoading={reqQ.isLoading} errorMessage={errMsg} onRetry={() => void reqQ.refetch()} />
        <ul className="space-y-3">
          {items.map((r) => (
            <li key={r.requestId} className="surface-card flex items-center justify-between px-5 py-4 text-sm">
              <div>
                <p className="font-semibold">{r.cafeName}</p>
                <p className="text-xs text-muted-foreground" dir="ltr">{r.tenantSlug}</p>
              </div>
              <StatusBadge status={r.state} />
            </li>
          ))}
        </ul>
      </>
    );
  }
  const list = data.requests.filter((r) => r.review === "approved").sort((a, b) => (a.provisioning === "succeeded" ? 1 : 0) - (b.provisioning === "succeeded" ? 1 : 0) || b.createdAt.localeCompare(a.createdAt));
  return (
    <>
      <PageHeader title={t("Provisioning queue", "قائمة التجهيز")} description={t("Approved cafés get an isolated database, migrations and default data. Jobs are idempotent.", "المقاهي المعتمدة تحصل على قاعدة بيانات مستقلة وترحيلات وبيانات افتراضية. المهام آمنة التكرار.")} actions={<DemoTag label={t("Simulated infrastructure", "بنية تحتية تجريبية")} />} />
      {list.length === 0 ? <EmptyState icon={Rocket} title={t("Nothing to provision", "لا يوجد ما يُجهز")} description={t("Approve an onboarding request to queue provisioning.", "اعتمد طلب انضمام لإضافته لقائمة التجهيز.")} /> : (
        <ul className="space-y-4">
          {list.map((r) => {
            const pct = Math.round((r.provisioningStep / DEMO.provisioningSteps.length) * 100);
            const cur = DEMO.provisioningSteps[Math.min(r.provisioningStep, DEMO.provisioningSteps.length - 1)];
            return (
              <li key={r.id} className="surface-card row-in p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="min-w-0 flex-1"><Link to="/admin/requests/$id" params={{ id: r.id }} className="font-bold hover:text-secondary">{r.cafeName}</Link><p className="text-xs text-muted-foreground">{t("Approved", "اعتمد")} {r.reviewedAt ? relative(r.reviewedAt) : ""}</p></div>
                  <StatusBadge status={r.provisioning === "queued" ? "queued_prov" : r.provisioning} />
                  {(r.provisioning === "queued" || r.provisioning === "not_started") && <Button size="sm" onClick={() => demo.startProvisioning(r.id)}><Play />{t("Start", "بدء")}</Button>}
                  {r.provisioning === "failed" && <Button size="sm" onClick={() => demo.startProvisioning(r.id)}><RotateCcw />{t("Retry", "إعادة")}</Button>}
                  {r.provisioning === "succeeded" && r.tenantId && <Button asChild size="sm" variant="outline"><Link to="/admin/tenants/$id" params={{ id: r.tenantId }}>{t("Open tenant", "فتح المستأجر")}</Link></Button>}
                </div>
                <div className="mt-4 flex items-center gap-3"><Progress value={pct} className="h-2" /><span className="num w-10 text-end text-xs text-muted-foreground">{pct}%</span></div>
                {r.provisioning !== "succeeded" && <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">{r.provisioning === "running" && <Loader2 className="size-3 animate-spin" />}{L(cur)}</p>}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
