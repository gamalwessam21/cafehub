import { Link, useNavigate } from "@tanstack/react-router";
import { CheckCircle2, Circle, Clock, CreditCard, Loader2, PartyPopper, Rocket, ShieldCheck, XCircle } from "lucide-react";
import { AuthLayout } from "@/shared/components/layouts/AuthLayout";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { Button } from "@/shared/components/ui/button";
import { Progress } from "@/shared/components/ui/progress";
import { useI18n } from "@/i18n";
import { DEMO, planPrice } from "@/state/demo/config";
import { demo } from "@/state/demo/store";
import { useData } from "@/state/demo/hooks";
import { cn } from "@/shared/utils/cn";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { useOnboardingStatusQuery } from "@/backend/query/use-api-queries";
import { ApiError } from "@/backend/errors/api-error";

export function OnboardingRequestPage({ requestId }: { requestId: string }) {
  const { t, L, money, dateTime, lang } = useI18n();
  const data = useData();
  const navigate = useNavigate();
  const isApiOnboarding = resolveDomainSource("onboarding") === "api";
  const apiStatus = useOnboardingStatusQuery(requestId, isApiOnboarding);

  if (isApiOnboarding) {
    if (apiStatus.isLoading) {
      return (
        <AuthLayout>
          <div className="flex items-center gap-3 py-10 text-muted-foreground">
            <Loader2 className="size-5 animate-spin" />
            <span>{t("Loading registration status…", "جارٍ تحميل حالة التسجيل…")}</span>
          </div>
        </AuthLayout>
      );
    }
    if (apiStatus.isError) {
      const msg = apiStatus.error instanceof ApiError
        ? apiStatus.error.toUserMessage(lang)
        : t("Could not load registration status.", "تعذر تحميل حالة التسجيل.");
      return (
        <AuthLayout>
          <h1 className="text-2xl font-bold">{t("Status unavailable", "الحالة غير متاحة")}</h1>
          <p className="mt-2 text-sm text-destructive" role="alert">{msg}</p>
          <Button asChild className="mt-6"><Link to="/get-started">{t("Start a new registration", "ابدأ تسجيلًا جديدًا")}</Link></Button>
        </AuthLayout>
      );
    }
    const statusText = apiStatus.data?.status ?? "unknown";
    return (
      <AuthLayout>
        <h1 className="text-2xl font-bold text-ink">{t("Registration status", "حالة التسجيل")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">#{requestId}</p>
        <div className="surface-card mt-6 flex items-center justify-between p-5">
          <span className="font-semibold">{t("Current status", "الحالة الحالية")}</span>
          <StatusBadge status={statusText} />
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button asChild variant="hero"><Link to="/login">{t("Go to sign in", "الانتقال لتسجيل الدخول")}</Link></Button>
          <Button asChild variant="ghost"><Link to="/">{t("Back to home", "العودة للرئيسية")}</Link></Button>
        </div>
      </AuthLayout>
    );
  }

  const req = data.requests.find((r) => r.id === requestId);

  if (!req) {
    return (
      <AuthLayout>
        <h1 className="text-2xl font-bold">{t("Registration not found", "التسجيل غير موجود")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("This link may have expired or the demo data was reset.", "ربما انتهى الرابط أو تمت إعادة ضبط بيانات العرض.")}</p>
        <Button asChild className="mt-6"><Link to="/get-started" >{t("Start a new registration", "ابدأ تسجيلًا جديدًا")}</Link></Button>
      </AuthLayout>
    );
  }

  const paid = req.payments.find((p) => p.status === "paid" || p.status === "refunded");
  const lastPay = req.payments[req.payments.length - 1];
  const plan = DEMO.plans.find((p) => p.id === req.planId)!;
  const total = DEMO.provisioningSteps.length;
  const pct = Math.round((req.provisioningStep / total) * 100);
  const ready = req.provisioning === "succeeded";

  const headline = req.review === "awaiting_payment"
    ? { icon: CreditCard, tone: "text-warning", title: t("Payment not completed", "لم يكتمل الدفع"), body: t("Your registration is saved. Complete the subscription payment to send it for review.", "تم حفظ تسجيلك. أكمل دفع الاشتراك لإرساله للمراجعة.") }
    : req.review === "awaiting_review"
      ? { icon: Clock, tone: "text-secondary", title: t("Awaiting CafeHub review", "بانتظار مراجعة CafeHub"), body: t("Payment received. Our team is reviewing your café. Your workspace is not created until it's approved.", "تم استلام الدفع. يراجع فريقنا بيانات مقهاك، ولن تُنشأ مساحة العمل قبل الاعتماد.") }
      : req.review === "rejected"
        ? { icon: XCircle, tone: "text-destructive", title: t("Registration not approved", "لم يتم اعتماد التسجيل"), body: t("We couldn't approve this registration. A refund has been initiated.", "تعذر اعتماد هذا التسجيل، وتم بدء إجراءات الاسترداد.") }
        : ready
          ? { icon: PartyPopper, tone: "text-success", title: t("Your café is ready!", "مقهاك جاهز!"), body: t("Your isolated CafeHub workspace has been provisioned. Sign in to set up your menu and tables.", "تم تجهيز مساحة عمل CafeHub المستقلة. سجّل الدخول لإعداد القائمة والطاولات.") }
          : req.provisioning === "failed"
            ? { icon: XCircle, tone: "text-destructive", title: t("Provisioning paused", "توقف التجهيز مؤقتًا"), body: t("A setup step failed. Our team will retry safely — no duplicate environment will be created.", "فشلت خطوة إعداد. سيعيد فريقنا المحاولة بأمان — بدون إنشاء بيئة مكررة.") }
            : { icon: Rocket, tone: "text-secondary", title: t("Approved — preparing your workspace", "تم الاعتماد — نجهز مساحة العمل"), body: t("We're creating your café's database and default settings.", "ننشئ قاعدة بيانات مقهاك والإعدادات الافتراضية.") };
  const H = headline.icon;

  const track = [
    { label: t("Subscription payment", "دفع الاشتراك"), status: paid ? (paid.status === "refunded" ? "refunded" : "paid") : lastPay?.status === "failed" ? "failed" : "pay_pending", done: !!paid },
    { label: t("CafeHub admin review", "مراجعة إدارة CafeHub"), status: req.review === "awaiting_payment" ? "not_started" : req.review, done: req.review === "approved" },
    { label: t("Workspace provisioning", "تجهيز مساحة العمل"), status: req.provisioning === "queued" ? "queued_prov" : req.provisioning, done: ready },
  ];

  return (
    <AuthLayout aside={<><p className="text-sm font-semibold">{req.cafeName}</p><p className="mt-1 text-xs text-muted-foreground">{t("Three separate states: payment, approval and provisioning.", "ثلاث حالات منفصلة: الدفع والاعتماد والتجهيز.")}</p></>}>
      <div className="flex items-center gap-2"><DemoTag /><span className="text-xs text-muted-foreground">#{req.id.slice(-6).toUpperCase()}</span></div>
      <div className="mt-4 flex items-start gap-4">
        <span className={cn("icon-pop grid size-14 shrink-0 place-items-center rounded-2xl bg-chip", headline.tone)}><H className="size-7" /></span>
        <div>
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">{headline.title}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{headline.body}</p>
        </div>
      </div>

      <ol className="mt-8 space-y-3">
        {track.map((s, i) => (
          <li key={s.label} className="surface-card flex items-center gap-4 p-4">
            {s.done ? <CheckCircle2 className="size-6 shrink-0 text-success" /> : <Circle className="size-6 shrink-0 text-border" />}
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">{t(`Step ${i + 1}`, `الخطوة ${i + 1}`)}</p>
              <p className="font-semibold">{s.label}</p>
            </div>
            <StatusBadge status={s.status} />
          </li>
        ))}
      </ol>

      {(req.provisioning === "running" || req.provisioning === "queued" || req.provisioning === "failed") && req.review === "approved" && (
        <div className="surface-card mt-4 p-5">
          <div className="mb-2 flex items-center justify-between text-sm"><span className="font-semibold">{t("Provisioning progress", "تقدم التجهيز")}</span><span className="num text-muted-foreground">{pct}%</span></div>
          <Progress value={pct} className="h-2.5" />
          <ul className="mt-4 space-y-2 text-sm">
            {DEMO.provisioningSteps.map((s, i) => (
              <li key={s.en} className="flex items-center gap-2">
                {i < req.provisioningStep ? <CheckCircle2 className="size-4 text-success" /> : i === req.provisioningStep && req.provisioning === "running" ? <Loader2 className="size-4 animate-spin text-secondary" /> : <Circle className="size-4 text-border" />}
                <span className={i < req.provisioningStep ? "text-ink" : "text-muted-foreground"}>{L(s)}</span>
              </li>
            ))}
          </ul>
          {req.provisioning === "queued" && <p className="mt-3 text-xs text-muted-foreground">{t("Queued — waiting for the platform team to start provisioning.", "في قائمة الانتظار — بانتظار بدء التجهيز من فريق المنصة.")}</p>}
        </div>
      )}

      <div className="surface-card mt-4 grid gap-3 p-5 text-sm sm:grid-cols-2">
        <div><p className="text-xs text-muted-foreground">{t("Plan", "الباقة")}</p><p className="font-semibold">{L(plan.name)} · {money(planPrice(req.planId, req.billing))}</p></div>
        <div><p className="text-xs text-muted-foreground">{t("Submitted", "تاريخ التقديم")}</p><p className="font-semibold">{dateTime(req.createdAt)}</p></div>
        {req.review === "rejected" && <div className="sm:col-span-2"><p className="text-xs text-muted-foreground">{t("Reason", "السبب")}</p><p className="font-semibold">{req.rejectionReason}</p><p className="mt-1 text-xs text-muted-foreground">{t("Refund", "الاسترداد")}: {req.refundStatus === "completed" ? t("completed", "مكتمل") : t("pending", "قيد التنفيذ")} — {L(DEMO.refundNote)}</p></div>}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {req.review === "awaiting_payment" && <Button variant="hero" onClick={() => { demo.paySubscription(req.id, "card", "success"); }}>{t("Retry payment (demo success)", "إعادة الدفع (نجاح تجريبي)")}</Button>}
        {ready ? (
          <Button variant="hero" size="lg" onClick={() => navigate({ to: "/login", search: { email: req.email } })}>{t("Sign in to your café", "سجّل الدخول لمقهاك")}</Button>
        ) : req.review === "awaiting_review" || (req.review === "approved" && !ready) ? (
          <Button variant="outline" onClick={() => { demo.setRole("super_admin"); navigate({ to: req.review === "awaiting_review" ? "/admin/requests/$id" : "/admin/provisioning", params: { id: req.id } } as never); }}>
            <ShieldCheck />{t("Presenter: review as Super Admin", "للعرض: راجع كمدير المنصة")}
          </Button>
        ) : null}
        <Button asChild variant="ghost"><Link to="/">{t("Back to home", "العودة للرئيسية")}</Link></Button>
      </div>
    </AuthLayout>
  );
}
