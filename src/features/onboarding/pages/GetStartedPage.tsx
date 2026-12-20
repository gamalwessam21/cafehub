import { useRef, useState } from "react";
import { isEgyptMobile, uid } from "@/state/demo/util";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, CreditCard, Loader2, Lock, XCircle } from "lucide-react";
import { toast } from "sonner";
import { AuthLayout, Stepper } from "@/shared/components/layouts/AuthLayout";
import { Field } from "@/shared/components/ui/Field";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/shared/components/ui/radio-group";
import { useI18n } from "@/i18n";
import { DEMO, planPrice } from "@/state/demo/config";
import { demo, useDemo } from "@/state/demo/store";
import { useData } from "@/state/demo/hooks";
import { cn } from "@/shared/utils/cn";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { postOnboardingRequests, postOnboardingRequestsByIdPayments } from "@/backend/modules/onboarding.service";
import { ApiError } from "@/backend/errors/api-error";

const CITIES = [["Cairo", "القاهرة"], ["Giza", "الجيزة"], ["Alexandria", "الإسكندرية"], ["Mansoura", "المنصورة"], ["Tanta", "طنطا"], ["Hurghada", "الغردقة"], ["Port Said", "بورسعيد"], ["Assiut", "أسيوط"]];

export function GetStartedPage({ initialPlan, initialBilling }: { initialPlan?: string; initialBilling?: "monthly" | "yearly" }) {
  const { t, L, money, lang } = useI18n();
  const navigate = useNavigate();
  const data = useData();
  const isApiOnboarding = resolveDomainSource("onboarding") === "api";
  const [apiError, setApiError] = useState("");
  const [step, setStep] = useState(0);
  const [f, setF] = useState({
    ownerName: "", email: "", phone: "", password: "",
    cafeName: "", slug: "", city: "Cairo", address: "", businessType: "independent" as "independent" | "chain" | "kiosk", expectedBranches: 1, expectedTables: 10,
    planId: initialPlan && DEMO.plans.some((p) => p.id === initialPlan) ? initialPlan : "",
    planVersionId: "",
    billing: (initialBilling ?? "monthly") as "monthly" | "yearly",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [requestId, setRequestId] = useState<string | null>(null);
  const [method, setMethod] = useState<"card" | "wallet" | "instapay">("card");
  const [outcome, setOutcome] = useState<"success" | "failure">("success");
  const [paying, setPaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const paymentIdemRef = useRef<{ requestId: string; key: string } | null>(null);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => { setF((x) => ({ ...x, [k]: v })); setErrors((e) => ({ ...e, [k]: "" })); };

  const steps = [t("Account", "الحساب"), t("Business", "النشاط"), t("Plan", "الباقة"), t("Payment", "الدفع")];

  const validate = (s: number) => {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (f.ownerName.trim().length < 3) e.ownerName = t("Enter your full name.", "أدخل اسمك بالكامل.");
      if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = t("Enter a valid email address.", "أدخل بريدًا إلكترونيًا صحيحًا.");
      if (!isEgyptMobile(f.phone)) e.phone = t("Enter an Egyptian mobile number, e.g. 010 1234 5678.", "أدخل رقم موبايل مصري، مثل 010 1234 5678.");
      if (f.password.length < 8) e.password = t("Use at least 8 characters.", "استخدم 8 أحرف على الأقل.");
    }
    if (s === 1) {
      if (f.cafeName.trim().length < 2) e.cafeName = t("Enter your café name.", "أدخل اسم المقهى.");
      if (f.address.trim().length < 4) e.address = t("Enter the main branch address.", "أدخل عنوان الفرع الرئيسي.");
      if (f.expectedBranches < 1) e.expectedBranches = t("At least 1 branch.", "فرع واحد على الأقل.");
      if (f.expectedTables < 1) e.expectedTables = t("At least 1 table.", "طاولة واحدة على الأقل.");
    }
    if (s === 2 && isApiOnboarding) {
      if (!f.planVersionId.trim()) e.planVersionId = t("Enter the plan version ID provided for your registration.", "أدخل معرف نسخة الباقة المخصص لتسجيلك.");
    }
    if (s === 2 && !isApiOnboarding && !f.planId) {
      e.planId = t("Select a plan.", "اختر باقة.");
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = async () => {
    if (!validate(step)) return;
    setApiError("");
    if (step === 2) {
      if (isApiOnboarding) {
        const slug = (f.slug.trim() || f.cafeName
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")) || `cafe-${Date.now()}`;
        try {
          const res = await postOnboardingRequests({
            ownerEmail: f.email.trim(),
            ownerFullName: f.ownerName.trim(),
            ownerPhone: f.phone.trim() || null,
            cafeName: f.cafeName.trim(),
            password: f.password,
            slug,
            planVersionId: f.planVersionId.trim(),
          });
          if (res.isDuplicate) {
            toast.info(t("You already have an active registration — showing its status.", "لديك تسجيل قائم بالفعل — نعرض حالته."));
            navigate({ to: "/onboarding/$requestId", params: { requestId: res.requestId } });
            return;
          }
          setRequestId(res.requestId);
        } catch (err) {
          setApiError(err instanceof ApiError ? err.toUserMessage(lang) : t("Could not submit registration.", "تعذر إرسال التسجيل."));
          return;
        }
      } else {
        const r = requestId
          ? (demo.updateRequestPlan(requestId, f.planId, f.billing), { id: requestId, duplicate: false })
          : demo.createRequest({ ownerName: f.ownerName, email: f.email, phone: f.phone, cafeName: f.cafeName, city: f.city, address: f.address, businessType: f.businessType, expectedBranches: f.expectedBranches, expectedTables: f.expectedTables, planId: f.planId, billing: f.billing });
        if (r.duplicate) {
          toast.info(t("You already have an active registration — showing its status.", "لديك تسجيل قائم بالفعل — نعرض حالته."));
          navigate({ to: "/onboarding/$requestId", params: { requestId: r.id } });
          return;
        }
        setRequestId(r.id);
      }
    }
    setStep((s) => s + 1);
  };

  const pay = async () => {
    if (!requestId) return;
    setPaying(true);
    setFailed(false);
    setApiError("");
    if (isApiOnboarding) {
      if (!paymentIdemRef.current || paymentIdemRef.current.requestId !== requestId) {
        paymentIdemRef.current = { requestId, key: uid("idem") };
      }
      try {
        await postOnboardingRequestsByIdPayments(requestId, paymentIdemRef.current.key);
        paymentIdemRef.current = null;
        setPaying(false);
        toast.success(t("Payment processed", "تمت معالجة الدفع"));
        navigate({ to: "/onboarding/$requestId", params: { requestId } });
      } catch (err) {
        setPaying(false);
        setFailed(true);
        setApiError(err instanceof ApiError ? err.toUserMessage(lang) : t("Payment failed.", "فشل الدفع."));
      }
      return;
    }
    window.setTimeout(() => {
      demo.paySubscription(requestId, method, outcome);
      setPaying(false);
      const req = useDataSnapshot(requestId);
      if (req?.review === "awaiting_review") {
        toast.success(t("Payment successful", "تم الدفع بنجاح"));
        navigate({ to: "/onboarding/$requestId", params: { requestId } });
      } else {
        setFailed(true);
      }
    }, 1400);
  };

  const effectivePlanId = f.planId || DEMO.plans[0]?.id || "plan_growth";
  const plan = DEMO.plans.find((p) => p.id === effectivePlanId)!;
  const price = planPrice(effectivePlanId, f.billing);
  void data;

  return (
    <AuthLayout>
      <p className="text-sm font-semibold text-secondary">{t("Join as a café owner", "انضم كصاحب مقهى")}</p>
      <h1 className="mt-1 text-3xl font-bold text-ink">{t("Register your café", "سجّل مقهاك")}</h1>
      <p className="mb-8 mt-2 text-sm text-muted-foreground">{t("Takes about 3 minutes. Your workspace is created after our team approves your registration.", "يستغرق 3 دقائق تقريبًا. تُنشأ مساحة العمل بعد اعتماد فريقنا لتسجيلك.")}</p>
      <Stepper steps={steps} current={step} />

      <form onSubmit={(e) => { e.preventDefault(); if (step < 3) void next(); else void pay(); }} noValidate className="page-enter space-y-5" key={step}>
        {apiError && (
          <p role="alert" className="row-in rounded-xl bg-danger-soft p-3 text-sm font-medium text-destructive">
            {apiError}
          </p>
        )}
        {step === 0 && (
          <>
            <Field label={t("Full name", "الاسم بالكامل")} htmlFor="ownerName" error={errors.ownerName} required>
              <Input id="ownerName" value={f.ownerName} onChange={(e) => set("ownerName", e.target.value)} autoComplete="name" aria-invalid={!!errors.ownerName} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t("Email", "البريد الإلكتروني")} htmlFor="email" error={errors.email} required>
                <Input id="email" type="email" dir="ltr" value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" aria-invalid={!!errors.email} />
              </Field>
              <Field label={t("Mobile", "الموبايل")} htmlFor="phone" error={errors.phone} required>
                <Input id="phone" type="tel" dir="ltr" placeholder="010 1234 5678" value={f.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" aria-invalid={!!errors.phone} />
              </Field>
            </div>
            <Field label={t("Password", "كلمة المرور")} htmlFor="password" error={errors.password} hint={t("At least 8 characters.", "8 أحرف على الأقل.")} required>
              <Input id="password" type="password" value={f.password} onChange={(e) => set("password", e.target.value)} autoComplete="new-password" aria-invalid={!!errors.password} />
            </Field>
            {!isApiOnboarding && (
              <button type="button" className="text-xs font-semibold text-secondary hover:underline" onClick={() => setF((x) => ({ ...x, ownerName: "Samir Ahmed", email: `samir+${Math.floor(Math.random() * 900 + 100)}@beanhouse.cafe`, phone: "010 1234 5678", password: "demo-pass-123", cafeName: "Bean House", address: "12 Road 9, Maadi" }))}>
                {t("Fill with demo details", "املأ ببيانات تجريبية")}
              </button>
            )}
          </>
        )}
        {step === 1 && (
          <>
            <Field label={t("Café name", "اسم المقهى")} htmlFor="cafeName" error={errors.cafeName} required>
              <Input id="cafeName" value={f.cafeName} onChange={(e) => set("cafeName", e.target.value)} aria-invalid={!!errors.cafeName} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t("City", "المدينة")} required>
                <Select value={f.city} onValueChange={(v) => set("city", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{CITIES.map(([en, ar]) => <SelectItem key={en} value={en}>{t(en, ar)}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label={t("Business type", "نوع النشاط")} required>
                <Select value={f.businessType} onValueChange={(v) => set("businessType", v as typeof f.businessType)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="independent">{t("Independent café", "مقهى مستقل")}</SelectItem>
                    <SelectItem value="chain">{t("Café chain", "سلسلة مقاهي")}</SelectItem>
                    <SelectItem value="kiosk">{t("Kiosk / coffee bar", "كشك / كوفي بار")}</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <Field label={t("Main branch address", "عنوان الفرع الرئيسي")} htmlFor="address" error={errors.address} required>
              <Input id="address" value={f.address} onChange={(e) => set("address", e.target.value)} aria-invalid={!!errors.address} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t("Expected branches", "عدد الفروع المتوقع")} htmlFor="eb" error={errors.expectedBranches}>
                <Input id="eb" type="number" min={1} value={f.expectedBranches} onChange={(e) => set("expectedBranches", Number(e.target.value))} />
              </Field>
              <Field label={t("Tables per branch (approx.)", "عدد الطاولات بالفرع (تقريبًا)")} htmlFor="et" error={errors.expectedTables}>
                <Input id="et" type="number" min={1} value={f.expectedTables} onChange={(e) => set("expectedTables", Number(e.target.value))} />
              </Field>
            </div>
          </>
        )}
        {step === 2 && (
          isApiOnboarding ? (
            <div className="space-y-4">
              <Field
                label={t("Plan version ID", "معرف نسخة الباقة")}
                htmlFor="planVersionId"
                error={errors.planVersionId}
                hint={t("Enter the planVersionId UUID assigned for your subscription.", "أدخل معرف نسخة الباقة المخصص لاشتراكك.")}
                required
              >
                <Input
                  id="planVersionId"
                  dir="ltr"
                  value={f.planVersionId}
                  onChange={(e) => set("planVersionId", e.target.value)}
                  placeholder={t("e.g. UUID from CafeHub", "مثال: UUID من CafeHub")}
                  aria-invalid={!!errors.planVersionId}
                />
              </Field>
              <Field
                label={t("Café URL slug (optional)", "معرف رابط المقهى (اختياري)")}
                htmlFor="cafeSlug"
                hint={t("Leave empty to generate from your café name.", "اتركه فارغًا ليُنشأ من اسم المقهى.")}
              >
                <Input
                  id="cafeSlug"
                  dir="ltr"
                  value={f.slug}
                  onChange={(e) => set("slug", e.target.value)}
                  placeholder={t("your-cafe-slug", "معرف-المقهى")}
                />
              </Field>
            </div>
          ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex rounded-xl border border-border bg-card p-1">
                {(["monthly", "yearly"] as const).map((b) => (
                  <button type="button" key={b} onClick={() => set("billing", b)} className={cn("press rounded-lg px-4 py-1.5 text-sm font-semibold", f.billing === b ? "bg-primary text-primary-foreground" : "text-ink hover:bg-accent")}>
                    {b === "monthly" ? t("Monthly", "شهري") : t(`Yearly −${DEMO.yearlyDiscount * 100}%`, `سنوي −${DEMO.yearlyDiscount * 100}%`)}
                  </button>
                ))}
              </div>
              <DemoTag label={t("Demo plans", "باقات تجريبية")} />
            </div>
            <RadioGroup value={effectivePlanId} onValueChange={(v) => set("planId", v)} className="gap-3">
              {DEMO.plans.map((p) => (
                <label key={p.id} className={cn("press flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition-colors", effectivePlanId === p.id ? "border-secondary bg-chip/60 shadow-card" : "border-border bg-card hover:bg-muted")}>
                  <RadioGroupItem value={p.id} className="mt-1" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold">{L(p.name)}</span>
                      {p.popular && <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[10px] font-bold uppercase text-secondary-foreground">{t("Popular", "الأكثر طلبًا")}</span>}
                    </div>
                    <p className="text-xs text-muted-foreground">{L(p.tagline)}</p>
                    <p className="mt-2 text-xs text-muted-foreground">{p.entitlements.slice(0, 3).map((e) => L(e)).join(" · ")}</p>
                  </div>
                  <div className="text-end">
                    <p className="num font-bold">{money(planPrice(p.id, f.billing))}</p>
                    <p className="text-[11px] text-muted-foreground">/{f.billing === "yearly" ? t("year", "سنة") : t("month", "شهر")}</p>
                  </div>
                </label>
              ))}
            </RadioGroup>
          </>
          )
        )}
        {step === 3 && (
          <>
            <div className="surface-card divide-y">
              <div className="flex items-center justify-between p-4"><span className="text-sm text-muted-foreground">{t("Café", "المقهى")}</span><span className="font-semibold">{f.cafeName}</span></div>
              {isApiOnboarding ? (
                <div className="flex items-center justify-between p-4"><span className="text-sm text-muted-foreground">{t("Plan version ID", "معرف الباقة")}</span><span className="font-mono text-xs" dir="ltr">{f.planVersionId}</span></div>
              ) : (
                <>
                  <div className="flex items-center justify-between p-4"><span className="text-sm text-muted-foreground">{t("Plan", "الباقة")}</span><span className="font-semibold">{L(plan.name)} · {f.billing === "yearly" ? t("Yearly", "سنوي") : t("Monthly", "شهري")}</span></div>
                  <div className="flex items-center justify-between p-4"><span className="font-semibold">{t("Due today", "المستحق اليوم")}</span><span className="num text-xl font-bold">{money(price)}</span></div>
                </>
              )}
            </div>
            <Field label={t("Payment method", "طريقة الدفع")}>
              <div className="grid gap-2 sm:grid-cols-3">
                {DEMO.subscriptionMethods.map((m) => (
                  <button type="button" key={m.id} onClick={() => setMethod(m.id)} className={cn("press flex h-12 items-center justify-center gap-2 rounded-xl border text-sm font-semibold", method === m.id ? "border-secondary bg-chip" : "border-border bg-card hover:bg-muted")}>
                    <CreditCard className="size-4" />{L(m.label)}
                  </button>
                ))}
              </div>
            </Field>
            {!isApiOnboarding && (
              <div className="rounded-2xl border border-dashed border-secondary/50 bg-warning-soft/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-warning">{t("Simulated checkout — no real payment is taken", "دفع تجريبي — لن يتم خصم أي مبلغ")}</p>
                  <DemoTag />
                </div>
                <div className="mt-3 flex gap-2">
                  {(["success", "failure"] as const).map((o) => (
                    <button type="button" key={o} onClick={() => setOutcome(o)} className={cn("press rounded-lg border px-3 py-1.5 text-xs font-semibold", outcome === o ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>
                      {o === "success" ? t("Outcome: success", "النتيجة: نجاح") : t("Outcome: declined", "النتيجة: رفض")}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {failed && (
              <div className="row-in flex gap-3 rounded-2xl border border-destructive/30 bg-danger-soft p-4" role="alert">
                <XCircle className="size-5 shrink-0 text-destructive" />
                <div>
                  <p className="text-sm font-bold text-destructive">{t("Payment declined", "تم رفض الدفع")}</p>
                  <p className="text-xs text-muted-foreground">{t("Your registration is saved but not submitted for review until payment succeeds. Try again or choose another method.", "تم حفظ تسجيلك لكنه لن يُرسل للمراجعة حتى يتم الدفع بنجاح. حاول مجددًا أو اختر طريقة أخرى.")}</p>
                </div>
              </div>
            )}
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Lock className="size-3.5" />{t("Your café is only created after CafeHub approves your registration.", "يُنشأ مقهاك فقط بعد اعتماد CafeHub لتسجيلك.")}</p>
          </>
        )}

        <div className="flex items-center justify-between gap-3 pt-2">
          {step > 0 ? (
            <Button type="button" variant="ghost" onClick={() => setStep((s) => s - 1)} disabled={paying}><ArrowLeft className="flip-rtl" />{t("Back", "رجوع")}</Button>
          ) : (
            <Link to="/" className="text-sm font-semibold text-muted-foreground hover:text-ink">{t("Back to home", "العودة للرئيسية")}</Link>
          )}
          <Button type="submit" variant="hero" size="lg" disabled={paying} className="min-w-40">
            {paying ? <><Loader2 className="animate-spin" />{t("Processing…", "جارٍ المعالجة…")}</> : step < 3 ? <>{t("Continue", "متابعة")}<ArrowRight className="flip-rtl" /></> : <><Check />{failed ? t("Try again", "حاول مجددًا") : isApiOnboarding ? t("Complete payment", "إتمام الدفع") : t(`Pay ${money(price)}`, `ادفع ${money(price)}`)}</>}
          </Button>
        </div>
        <p className="border-t border-border/60 pt-4 text-center text-sm text-muted-foreground">
          {t("Already have an account?", "لديك حساب بالفعل؟")}{" "}
          <Link to="/login" className="font-semibold text-secondary hover:underline">
            {t("Sign in", "تسجيل الدخول")}
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}

function useDataSnapshot(id: string) { return useDemo.getState().data.requests.find((r) => r.id === id); }
