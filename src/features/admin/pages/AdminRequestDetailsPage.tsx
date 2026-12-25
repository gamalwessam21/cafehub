import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Building2, Check, CheckCircle2, Circle, Loader2, Play, RotateCcw, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Section } from "@/shared/components/layouts/PageHeader";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { Field } from "@/shared/components/ui/Field";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { Button } from "@/shared/components/ui/button";
import { Textarea } from "@/shared/components/ui/textarea";
import { Progress } from "@/shared/components/ui/progress";
import { Switch } from "@/shared/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/shared/components/ui/radio-group";
import { useI18n } from "@/i18n";
import { useData } from "@/state/demo/hooks";
import { demo } from "@/state/demo/store";
import { DEMO, planPrice } from "@/state/demo/config";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import {
  useAdminOnboardingRequestDetailQuery,
  useApproveOnboardingMutation,
  useRejectOnboardingMutation,
} from "@/backend/query/use-api-queries";
import { ApiError, firstFieldError } from "@/backend/errors/api-error";

export function AdminRequestDetailsPage({ id }: { id: string }) {
  const isApi = resolveDomainSource("admin") === "api";
  if (isApi) return <ApiAdminRequestDetails id={id} />;
  return <DemoAdminRequestDetails id={id} />;
}

function ApiAdminRequestDetails({ id }: { id: string }) {
  const { t, lang, dateTime } = useI18n();
  const detailQuery = useAdminOnboardingRequestDetailQuery(id, true);
  const approveMut = useApproveOnboardingMutation();
  const rejectMut = useRejectOnboardingMutation();

  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectErr, setRejectErr] = useState<string | null>(null);

  const errMsg = detailQuery.error instanceof ApiError
    ? detailQuery.error.toUserMessage(lang)
    : detailQuery.isError
      ? t("Could not load request details.", "تعذر تحميل تفاصيل الطلب.")
      : null;
  const d = detailQuery.data;
  const canReview = d ? /pending|submitted|review|awaiting/i.test(String(d.state)) : false;

  const submitReject = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = rejectReason.trim();
    if (!trimmed) {
      setRejectErr(t("Please enter a rejection reason.", "يرجى إدخال سبب الرفض."));
      return;
    }
    setRejectErr(null);
    rejectMut.mutate(
      { id, body: { requestId: id, reason: trimmed } },
      {
        onSuccess: () => {
          toast.success(t("Request rejected", "تم رفض الطلب"));
          setRejectOpen(false);
          setRejectReason("");
        },
        onError: (err) => {
          const detail =
            firstFieldError(err, "reason", "requestId") ??
            (err instanceof ApiError ? err.toUserMessage(lang) : t("Rejection failed", "فشل الرفض"));
          setRejectErr(detail);
        },
      },
    );
  };

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-3 -ms-2">
        <Link to="/admin/requests">
          <ArrowLeft className="flip-rtl" />
          {t("All requests", "كل الطلبات")}
        </Link>
      </Button>
      <ApiStatusBanner isLoading={detailQuery.isLoading} errorMessage={errMsg} onRetry={() => void detailQuery.refetch()} />
      {d && (
        <>
          <PageHeader
            title={d.cafeName}
            eyebrow={<StatusBadge status={String(d.state).toLowerCase()} label={d.state} />}
            description={`${d.ownerFullName} · ${d.ownerEmail}`}
            actions={
              canReview ? (
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    className="text-destructive hover:bg-danger-soft hover:text-destructive"
                    disabled={approveMut.isPending || rejectMut.isPending}
                    onClick={() => {
                      setRejectReason("");
                      setRejectErr(null);
                      setRejectOpen(true);
                    }}
                  >
                    <X />
                    {t("Reject", "رفض")}
                  </Button>
                  <Button
                    variant="success"
                    disabled={approveMut.isPending || rejectMut.isPending}
                    onClick={() =>
                      approveMut.mutate(id, {
                        onSuccess: () => toast.success(t("Request approved", "تم اعتماد الطلب")),
                        onError: (e) => toast.error(e instanceof ApiError ? e.toUserMessage(lang) : t("Approval failed", "فشل الاعتماد")),
                      })
                    }
                  >
                    {approveMut.isPending ? <Loader2 className="animate-spin" /> : <Check />}
                    {t("Approve", "اعتماد")}
                  </Button>
                </div>
              ) : undefined
            }
          />

          <div className="grid gap-6 xl:grid-cols-3">
            <Section className="xl:col-span-2" title={t("Business & owner information", "بيانات المقهى والمالك")}>
              <dl className="grid gap-4 text-sm sm:grid-cols-2">
                <div><dt className="text-xs text-muted-foreground">{t("Owner name", "اسم المالك")}</dt><dd className="mt-0.5 font-semibold">{d.ownerFullName}</dd></div>
                <div><dt className="text-xs text-muted-foreground">{t("Email", "البريد الإلكتروني")}</dt><dd className="mt-0.5 font-semibold" dir="ltr">{d.ownerEmail}</dd></div>
                <div><dt className="text-xs text-muted-foreground">{t("Phone", "الهاتف")}</dt><dd className="mt-0.5 font-semibold" dir="ltr">{d.ownerPhoneNumber ?? "—"}</dd></div>
                <div><dt className="text-xs text-muted-foreground">{t("Tenant slug", "معرف المقهى")}</dt><dd className="mt-0.5 font-mono text-xs font-semibold" dir="ltr">{d.tenantSlug}</dd></div>
                <div><dt className="text-xs text-muted-foreground">{t("Submitted", "تاريخ التقديم")}</dt><dd className="num mt-0.5 font-semibold">{dateTime(d.createdAt)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">{t("Reviewed at", "تاريخ المراجعة")}</dt><dd className="num mt-0.5 font-semibold">{d.reviewedAt ? dateTime(d.reviewedAt) : "—"}</dd></div>
              </dl>
            </Section>

            <div className="space-y-6">
              <Section title={t("Plan & payment", "الباقة والدفع")}>
                <dl className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground">{t("Plan key", "الباقة")}</dt>
                    <dd className="font-semibold">{d.planKey} (v{d.planVersionNumber})</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground">{t("Payment status", "حالة الدفع")}</dt>
                    <dd>{d.paymentStatus ? <StatusBadge status={String(d.paymentStatus).toLowerCase()} label={d.paymentStatus} /> : "—"}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground">{t("Paid at", "تاريخ الدفع")}</dt>
                    <dd className="num text-xs font-semibold">{d.paidAt ? dateTime(d.paidAt) : "—"}</dd>
                  </div>
                </dl>
              </Section>

              {d.rejectionReason && (
                <Section title={t("Rejection reason", "سبب الرفض")}>
                  <p className="text-sm">{d.rejectionReason}</p>
                </Section>
              )}
            </div>
          </div>

          <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
            <DialogContent className="rounded-2xl sm:max-w-md">
              <DialogHeader className="text-start">
                <DialogTitle>{t("Reject onboarding request", "رفض طلب الانضمام")}</DialogTitle>
                <DialogDescription>
                  {t("Provide a clear reason for rejecting this café registration.", "أدخل سببًا واضحًا لرفض طلب تسجيل هذا المقهى.")}
                </DialogDescription>
              </DialogHeader>
              <form className="space-y-4" onSubmit={submitReject}>
                <Field label={t("Rejection reason", "سبب الرفض")} required error={rejectErr ?? undefined}>
                  <Textarea
                    rows={4}
                    value={rejectReason}
                    onChange={(e) => { setRejectReason(e.target.value); setRejectErr(null); }}
                    placeholder={t("Explain what is missing or invalid…", "وضّح البيانات الناقصة أو غير الصالحة…")}
                    autoFocus
                  />
                </Field>
                <DialogFooter className="gap-2">
                  <Button type="button" variant="outline" onClick={() => setRejectOpen(false)}>{t("Cancel", "إلغاء")}</Button>
                  <Button type="submit" variant="destructive" disabled={rejectMut.isPending}>
                    {rejectMut.isPending ? <Loader2 className="animate-spin" /> : <X />}
                    {t("Confirm rejection", "تأكيد الرفض")}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </>
      )}
    </>
  );
}

function DemoAdminRequestDetails({ id }: { id: string }) {
  const { t, L, money, dateTime } = useI18n();
  const data = useData();
  const req = data.requests.find((r) => r.id === id);
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [note, setNote] = useState("");
  const [reason, setReason] = useState(DEMO.rejectionReasons[0].en);
  const [custom, setCustom] = useState("");
  const [reasonErr, setReasonErr] = useState("");

  if (!req) return <p className="text-muted-foreground">{t("Request not found.", "الطلب غير موجود.")}</p>;
  const plan = DEMO.plans.find((p) => p.id === req.planId)!;
  const paid = req.payments.some((p) => p.status === "paid");
  const pct = Math.round((req.provisioningStep / DEMO.provisioningSteps.length) * 100);
  const tenant = data.tenants.find((x) => x.id === req.tenantId);

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-3 -ms-2"><Link to="/admin/requests"><ArrowLeft className="flip-rtl" />{t("All requests", "كل الطلبات")}</Link></Button>
      <PageHeader
        title={req.cafeName}
        eyebrow={<div className="flex flex-wrap gap-2"><StatusBadge status={req.review} /><StatusBadge status={req.provisioning === "queued" ? "queued_prov" : req.provisioning} /></div>}
        description={t(`Submitted ${dateTime(req.createdAt)} by ${req.ownerName}`, `قُدم ${dateTime(req.createdAt)} بواسطة ${req.ownerName}`)}
        actions={req.review === "awaiting_review" ? (
          <>
            <Button variant="outline" className="text-destructive hover:bg-danger-soft hover:text-destructive" onClick={() => setRejectOpen(true)}><X />{t("Reject", "رفض")}</Button>
            <Button variant="success" onClick={() => setApproveOpen(true)}><Check />{t("Approve", "اعتماد")}</Button>
          </>
        ) : tenant ? (
          <Button asChild variant="outline"><Link to="/admin/tenants/$id" params={{ id: tenant.id }}><Building2 />{t("Open tenant record", "فتح سجل المستأجر")}</Link></Button>
        ) : null}
      />
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Section title={t("Business information", "بيانات النشاط")}>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              {[
                [t("Owner", "المالك"), req.ownerName], [t("Email", "البريد"), req.email], [t("Phone", "الهاتف"), req.phone], [t("City", "المدينة"), req.city],
                [t("Address", "العنوان"), req.address || "—"], [t("Business type", "نوع النشاط"), req.businessType], [t("Expected branches", "الفروع المتوقعة"), String(req.expectedBranches)], [t("Tables per branch", "الطاولات بالفرع"), String(req.expectedTables)],
              ].map(([k, v]) => <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="mt-0.5 font-semibold" dir={k.includes("@") ? "ltr" : undefined}>{v}</dd></div>)}
            </dl>
          </Section>
          {req.review === "approved" && (
            <Section title={t("Tenant provisioning", "تجهيز المستأجر")} description={t("Runs only after approval. Retries resume safely without duplicating the environment.", "يعمل فقط بعد الاعتماد. إعادة المحاولة تستكمل بأمان دون تكرار البيئة.")} actions={<DemoTag />}>
              <div className="mb-2 flex items-center justify-between text-sm"><StatusBadge status={req.provisioning === "queued" ? "queued_prov" : req.provisioning} /><span className="num text-muted-foreground">{pct}%</span></div>
              <Progress value={pct} className="h-2.5" />
              <ul className="mt-4 space-y-2 text-sm">
                {DEMO.provisioningSteps.map((s, i) => (
                  <li key={s.en} className="flex items-center gap-2">
                    {i < req.provisioningStep ? <CheckCircle2 className="size-4 text-success" /> : i === req.provisioningStep && req.provisioning === "running" ? <Loader2 className="size-4 animate-spin text-secondary" /> : i === req.provisioningStep && req.provisioning === "failed" ? <X className="size-4 text-destructive" /> : <Circle className="size-4 text-border" />}
                    <span className={i < req.provisioningStep ? "" : "text-muted-foreground"}>{L(s)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {(req.provisioning === "queued" || req.provisioning === "not_started") && <Button onClick={() => demo.startProvisioning(req.id)}><Play />{t("Start provisioning", "بدء التجهيز")}</Button>}
                {req.provisioning === "failed" && <Button onClick={() => { demo.startProvisioning(req.id); toast.info(t("Retrying from the failed step", "إعادة المحاولة من الخطوة الفاشلة")); }}><RotateCcw />{t("Retry safely", "إعادة المحاولة بأمان")}</Button>}
                {req.provisioning !== "succeeded" && (
                  <label className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Switch checked={!!req.simulateFailure} onCheckedChange={(v) => demo.setSimulateFailure(req.id, v)} />
                    {t("Simulate failure at step 3", "محاكاة فشل في الخطوة 3")}
                  </label>
                )}
                {req.provisioning === "succeeded" && tenant && <Button asChild variant="success"><Link to="/admin/tenants/$id" params={{ id: tenant.id }}><Building2 />{t("Tenant ready — open record", "المستأجر جاهز — افتح السجل")}</Link></Button>}
              </div>
              {req.provisioningLog.length > 0 && (
                <div className="mt-5 rounded-xl bg-primary-deep p-4 font-mono text-xs text-on-dark/85" dir="ltr">
                  {req.provisioningLog.map((l, i) => <p key={i} className={l.ok ? "" : "text-sand"}>[{new Date(l.at).toLocaleTimeString()}] {l.ok ? "✓" : "✗"} {l.message.en}</p>)}
                </div>
              )}
            </Section>
          )}
        </div>
        <div className="space-y-6">
          <Section title={t("Subscription", "الاشتراك")}>
            <p className="font-bold">{L(plan.name)} · {req.billing === "yearly" ? t("Yearly", "سنوي") : t("Monthly", "شهري")}</p>
            <p className="num text-2xl font-bold">{money(planPrice(req.planId, req.billing))}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {req.payments.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 rounded-xl bg-muted px-3 py-2">
                  <span><span className="font-mono text-xs" dir="ltr">{p.reference}</span><span className="block text-xs text-muted-foreground">{dateTime(p.at)} · {p.method}</span></span>
                  <StatusBadge status={p.status === "pending" ? "pay_pending" : p.status} />
                </li>
              ))}
              {req.payments.length === 0 && <li className="text-muted-foreground">{t("No payment attempts yet.", "لا توجد محاولات دفع بعد.")}</li>}
            </ul>
            {!paid && req.review === "awaiting_payment" && <p className="mt-3 text-xs text-muted-foreground">{t("Cannot be reviewed until the subscription is paid.", "لا يمكن المراجعة قبل دفع الاشتراك.")}</p>}
          </Section>
          {req.review === "rejected" && (
            <Section title={t("Rejection & refund", "الرفض والاسترداد")}>
              <p className="text-sm">{req.rejectionReason}</p>
              <div className="mt-3 flex items-center justify-between"><span className="text-sm text-muted-foreground">{t("Refund", "الاسترداد")}</span><StatusBadge status={req.refundStatus === "completed" ? "refunded" : "pay_pending"} /></div>
              <p className="mt-2 text-xs text-muted-foreground">{L(DEMO.refundNote)}</p>
              {req.refundStatus === "pending" && <Button className="mt-3" variant="outline" size="sm" onClick={() => demo.markRefund(req.id)}>{t("Mark refund completed (demo)", "تأكيد الاسترداد (تجريبي)")}</Button>}
            </Section>
          )}
          {req.reviewNote && <Section title={t("Review note", "ملاحظة المراجعة")}><p className="text-sm">{req.reviewNote}</p></Section>}
        </div>
      </div>

      <Dialog open={approveOpen} onOpenChange={setApproveOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader className="text-start"><DialogTitle>{t(`Approve ${req.cafeName}?`, `اعتماد ${req.cafeName}؟`)}</DialogTitle><DialogDescription>{t("This creates the tenant registry record and queues provisioning of an isolated database.", "سيتم إنشاء سجل المستأجر ووضع تجهيز قاعدة بيانات مستقلة في قائمة الانتظار.")}</DialogDescription></DialogHeader>
          <Field label={t("Internal note (optional)", "ملاحظة داخلية (اختياري)")}><Textarea value={note} onChange={(e) => setNote(e.target.value)} /></Field>
          <DialogFooter className="gap-2"><Button variant="outline" onClick={() => setApproveOpen(false)}>{t("Cancel", "إلغاء")}</Button><Button variant="success" onClick={() => { demo.approveRequest(req.id, note); setApproveOpen(false); toast.success(t("Request approved — provisioning queued", "تم الاعتماد — التجهيز في قائمة الانتظار")); }}><Check />{t("Approve", "اعتماد")}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader className="text-start"><DialogTitle>{t("Reject registration", "رفض التسجيل")}</DialogTitle><DialogDescription>{t("The owner is notified and the refund process starts (policy TBD).", "سيتم إخطار المالك وبدء إجراءات الاسترداد (السياسة لم تُحدد).")}</DialogDescription></DialogHeader>
          <RadioGroup value={reason} onValueChange={setReason} className="gap-2">
            {[...DEMO.rejectionReasons.map((r) => r.en), "__other"].map((r) => (
              <label key={r} className="flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm hover:bg-muted"><RadioGroupItem value={r} />{r === "__other" ? t("Other reason", "سبب آخر") : L(DEMO.rejectionReasons.find((x) => x.en === r))}</label>
            ))}
          </RadioGroup>
          {reason === "__other" && <Field label={t("Reason", "السبب")} error={reasonErr} required><Textarea value={custom} onChange={(e) => { setCustom(e.target.value); setReasonErr(""); }} /></Field>}
          <DialogFooter className="gap-2"><Button variant="outline" onClick={() => setRejectOpen(false)}>{t("Cancel", "إلغاء")}</Button><Button variant="destructive" onClick={() => { const r = reason === "__other" ? custom.trim() : reason; if (!r) { setReasonErr(t("Please enter a reason.", "من فضلك أدخل السبب.")); return; } demo.rejectRequest(req.id, r); setRejectOpen(false); toast.success(t("Request rejected — refund pending", "تم الرفض — الاسترداد قيد التنفيذ")); }}>{t("Reject request", "رفض الطلب")}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
