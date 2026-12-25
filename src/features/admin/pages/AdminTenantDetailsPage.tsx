import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Ban, CreditCard, Database, ExternalLink, History, PlayCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Section } from "@/shared/components/layouts/PageHeader";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { ConfirmDialog } from "@/shared/components/ui/ConfirmDialog";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { Button } from "@/shared/components/ui/button";
import { useI18n } from "@/i18n";
import { useData } from "@/state/demo/hooks";
import { demo } from "@/state/demo/store";
import { DEMO, planPrice } from "@/state/demo/config";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import {
  useAdminTenantSubscriptionHistoryQuery,
  useAdminTenantSubscriptionQuery,
} from "@/backend/query/use-api-queries";
import { ApiError } from "@/backend/errors/api-error";

export function AdminTenantDetailsPage({ id }: { id: string }) {
  const isApi = resolveDomainSource("admin") === "api";
  if (isApi) return <ApiAdminTenantDetails id={id} />;
  return <DemoAdminTenantDetails id={id} />;
}

function ApiAdminTenantDetails({ id }: { id: string }) {
  const { t, lang, date, dateTime, num } = useI18n();
  const subQ = useAdminTenantSubscriptionQuery(id, true);
  const histQ = useAdminTenantSubscriptionHistoryQuery(id, true);

  const isNotFound = subQ.error instanceof ApiError && subQ.error.status === 404;
  const errMsg = isNotFound
    ? null
    : subQ.error instanceof ApiError
      ? subQ.error.toUserMessage(lang)
      : subQ.isError
        ? t("Failed to load tenant subscription.", "تعذر تحميل اشتراك المستأجر.")
        : null;

  const sub = subQ.data;
  const history = histQ.data?.items ?? [];

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-3 -ms-2">
        <Link to="/admin/tenants">
          <ArrowLeft className="flip-rtl" />
          {t("All tenants", "كل المستأجرين")}
        </Link>
      </Button>

      <ApiStatusBanner isLoading={subQ.isLoading} errorMessage={errMsg} onRetry={() => void subQ.refetch()} />

      {!subQ.isLoading && isNotFound && (
        <EmptyState
          icon={CreditCard}
          title={t("No subscription record found", "لم يُعثر على سجل اشتراك")}
          description={t(
            "This route expects a valid tenantId from GET /api/v1/admin/tenants/{tenantId}/subscription. The backend currently has no list endpoint for tenants.",
            "هذه الصفحة تستخدم معرف المستأجر مع المسار /api/v1/admin/tenants/{tenantId}/subscription. الخادم لا يوفر حاليًا قائمة بالمستأجرين.",
          )}
        />
      )}

      {sub && (
        <>
          <PageHeader
            title={sub.planName ?? sub.planCode ?? t("Tenant subscription", "اشتراك المستأجر")}
            eyebrow={
              <div className="flex flex-wrap gap-2">
                <StatusBadge status={String(sub.tenantStatus).toLowerCase()} label={sub.tenantStatus} />
                <StatusBadge status={String(sub.status).toLowerCase()} label={sub.status} />
              </div>
            }
            description={
              <span className="font-mono text-xs" dir="ltr">
                {sub.tenantId ?? id}
              </span>
            }
          />

          <div className="grid gap-6 xl:grid-cols-3">
            <Section className="xl:col-span-2" title={t("Subscription overview", "ملخص الاشتراك")} icon={CreditCard}>
              <dl className="grid gap-4 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-muted-foreground">{t("Subscription ID", "معرف الاشتراك")}</dt>
                  <dd className="font-mono text-xs" dir="ltr">{sub.subscriptionId}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">{t("Plan", "الباقة")}</dt>
                  <dd className="font-semibold">
                    {sub.planName ?? "—"}{sub.planCode ? ` (${sub.planCode})` : ""}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">{t("Plan version", "إصدار الباقة")}</dt>
                  <dd className="num font-semibold">{sub.planVersionNumber ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">{t("Price", "السعر")}</dt>
                  <dd className="num font-semibold">
                    {sub.price != null ? `${num(Number(sub.price))} ${sub.currencyCode ?? ""}`.trim() : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">{t("Period", "الدورة")}</dt>
                  <dd className="num font-semibold">
                    {sub.periodNumber != null ? `#${sub.periodNumber}` : "—"}
                    {sub.periodStatus ? ` · ${sub.periodStatus}` : ""}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">{t("Current period dates", "تواريخ الدورة")}</dt>
                  <dd className="num text-xs font-semibold">
                    {sub.startsAt ? date(sub.startsAt) : "—"} → {sub.endsAt ? date(sub.endsAt) : "—"}
                  </dd>
                </div>
              </dl>
            </Section>

            <Section title={t("Tenant status", "حالة المستأجر")}>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">{t("Tenant", "المستأجر")}</span>
                  <StatusBadge status={String(sub.tenantStatus).toLowerCase()} label={sub.tenantStatus} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">{t("Subscription", "الاشتراك")}</span>
                  <StatusBadge status={String(sub.status).toLowerCase()} label={sub.status} />
                </div>
                <Button variant="outline" size="sm" className="w-full" onClick={() => { void subQ.refetch(); void histQ.refetch(); }}>
                  <RefreshCw />
                  {t("Refresh", "تحديث")}
                </Button>
              </div>
            </Section>

            <Section className="xl:col-span-3" title={t("Subscription history", "سجل تغييرات الاشتراك")} icon={History}>
              <ApiStatusBanner
                isLoading={histQ.isLoading}
                errorMessage={histQ.error instanceof ApiError ? histQ.error.toUserMessage(lang) : null}
                onRetry={() => void histQ.refetch()}
              />
              {!histQ.isLoading && history.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("No history events recorded yet.", "لا توجد أحداث مسجلة بعد.")}</p>
              ) : (
                <ul className="divide-y text-sm">
                  {history.map((h) => (
                    <li key={h.id} className="flex flex-wrap items-center gap-3 py-3">
                      <StatusBadge status={String(h.toStatus).toLowerCase()} label={h.fromStatus ? `${h.fromStatus} → ${h.toStatus}` : h.toStatus} />
                      {h.periodNumber != null && <span className="num text-xs text-muted-foreground">{t("Period", "دورة")} #{h.periodNumber}</span>}
                      {h.reason && <span className="text-sm">{h.reason}</span>}
                      <span className="num ms-auto text-xs text-muted-foreground">{dateTime(h.occurredAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Section>
          </div>
        </>
      )}
    </>
  );
}

function DemoAdminTenantDetails({ id }: { id: string }) {
  const { t, L, money, date, dateTime } = useI18n();
  const data = useData();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);

  const x = data.tenants.find((tn) => tn.id === id);
  if (!x) return <p>{t("Tenant not found.", "المستأجر غير موجود.")}</p>;
  const branches = data.branches.filter((b) => b.cafeId === x.cafeId);
  const products = data.products.filter((p) => p.cafeId === x.cafeId).length;
  const staff = data.staff.filter((s) => s.cafeId === x.cafeId).length;
  const req = data.requests.find((r) => r.id === x.requestId);
  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-3 -ms-2"><Link to="/admin/tenants"><ArrowLeft className="flip-rtl" />{t("All tenants", "كل المستأجرين")}</Link></Button>
      <PageHeader title={x.name} eyebrow={<div className="flex gap-2"><StatusBadge status={x.status} /><StatusBadge status={x.subscriptionStatus} /></div>} description={`${x.ownerName} · ${x.email} · ${x.city}`}
        actions={<>
          {x.status === "active" && <Button variant="outline" onClick={() => { demo.patchSession({ cafeId: x.cafeId, branchId: branches[0]?.id ?? "" }); demo.setRole("owner"); navigate({ to: "/owner" }); }}><PlayCircle />{t("Open as owner (demo)", "فتح كمالك (تجريبي)")}</Button>}
          <Button variant={x.status === "active" ? "outline" : "success"} className={x.status === "active" ? "text-destructive hover:bg-danger-soft hover:text-destructive" : ""} onClick={() => setConfirm(true)}><Ban />{x.status === "active" ? t("Suspend", "تعليق") : t("Reactivate", "إعادة تفعيل")}</Button>
        </>} />
      <div className="grid gap-6 xl:grid-cols-3">
        <Section className="xl:col-span-2" title={t("Tenant environment", "بيئة المستأجر")} actions={<DemoTag />}>
          <dl className="grid gap-4 text-sm sm:grid-cols-3">
            <div><dt className="text-xs text-muted-foreground">{t("Tenant ID", "معرف المستأجر")}</dt><dd className="font-mono text-xs" dir="ltr">{x.id}</dd></div>
            <div><dt className="text-xs text-muted-foreground">{t("Database", "قاعدة البيانات")}</dt><dd className="flex items-center gap-1 font-mono text-xs" dir="ltr"><Database className="size-3" />{x.dbRef}</dd></div>
            <div><dt className="text-xs text-muted-foreground">{t("Created", "تاريخ الإنشاء")}</dt><dd className="font-semibold">{date(x.createdAt)}</dd></div>
            <div><dt className="text-xs text-muted-foreground">{t("Branches", "الفروع")}</dt><dd className="num font-semibold">{branches.length}</dd></div>
            <div><dt className="text-xs text-muted-foreground">{t("Menu items", "أصناف القائمة")}</dt><dd className="num font-semibold">{products}</dd></div>
            <div><dt className="text-xs text-muted-foreground">{t("Staff accounts", "حسابات الموظفين")}</dt><dd className="num font-semibold">{staff}</dd></div>
          </dl>
          <p className="mt-4 text-xs text-muted-foreground">{t("Platform admins see registry and subscription data only — not the café's private orders or customers.", "مدير المنصة يرى بيانات السجل والاشتراك فقط — وليس طلبات المقهى الخاصة.")}</p>
          {req && <Button asChild variant="link" className="mt-2"><Link to="/admin/requests/$id" params={{ id: req.id }}><ExternalLink />{t("View onboarding request", "عرض طلب الانضمام")}</Link></Button>}
        </Section>
        <Section title={t("Subscription", "الاشتراك")}>
          <p className="font-bold">{L(DEMO.plans.find((p) => p.id === x.planId)?.name)} · {x.billing === "yearly" ? t("Yearly", "سنوي") : t("Monthly", "شهري")}</p>
          <p className="num text-2xl font-bold">{money(planPrice(x.planId, x.billing))}</p>
          <p className="mt-1 text-xs text-muted-foreground">{t("Renews", "التجديد")}: {date(x.renewsAt)}</p>
          {x.subscriptionStatus === "past_due" && <Button className="mt-4 w-full" onClick={() => { demo.retrySubscriptionPayment(x.id); toast.success(t("Renewal collected (demo)", "تم تحصيل التجديد (تجريبي)")); }}><RefreshCw />{t("Retry renewal payment", "إعادة محاولة دفع التجديد")}</Button>}
        </Section>
        <Section className="xl:col-span-3" title={t("Payment history", "سجل المدفوعات")}>
          <ul className="divide-y text-sm">
            {[...x.payments].reverse().map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-3 py-3">
                <span className="font-mono text-xs" dir="ltr">{p.reference}</span>
                <span className="text-muted-foreground">{dateTime(p.at)}</span>
                <span className="text-muted-foreground">{p.method}</span>
                <span className="num ms-auto font-semibold">{money(p.amount)}</span>
                <StatusBadge status={p.status === "pending" ? "pay_pending" : p.status} />
              </li>
            ))}
          </ul>
        </Section>
      </div>
      <ConfirmDialog open={confirm} onOpenChange={setConfirm} destructive={x.status === "active"}
        title={x.status === "active" ? t(`Suspend ${x.name}?`, `تعليق ${x.name}؟`) : t(`Reactivate ${x.name}?`, `إعادة تفعيل ${x.name}؟`)}
        description={x.status === "active" ? t("Owner and staff sign-in will be blocked until reactivated.", "سيتم منع دخول المالك والموظفين حتى إعادة التفعيل.") : t("Owner and staff will be able to sign in again.", "سيتمكن المالك والموظفون من الدخول مجددًا.")}
        onConfirm={() => { demo.setTenantStatus(x.id, x.status === "active" ? "suspended" : "active"); toast.success(t("Tenant updated", "تم تحديث المستأجر")); }} />
    </>
  );
}
