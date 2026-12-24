import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";
import { AuthLayout } from "@/shared/components/layouts/AuthLayout";
import { Field } from "@/shared/components/ui/Field";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { useI18n } from "@/i18n";
import { demo } from "@/state/demo/store";
import { useData } from "@/state/demo/hooks";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { loginAdmin, loginTenant } from "@/backend/auth/auth-session";
import { getMe } from "@/backend/modules/tenant-auth.service";
import { ApiError } from "@/backend/errors/api-error";
import { isValidTenantSlug } from "@/backend/tenant/tenant-context";
import { isOwnerPortalUser } from "@/backend/tenant/branch-context";

export const ADMIN_EMAIL = "admin@cafehub.app";

export function LoginPage({ initialEmail = "" }: { initialEmail?: string }) {
  const { t, L, lang } = useI18n();
  const data = useData();
  const navigate = useNavigate();
  const isApiAuth = resolveDomainSource("auth") === "api";
  const [accountType, setAccountType] = useState<"tenant" | "admin">("tenant");
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [tenantSlug, setTenantSlug] = useState("");
  const [err, setErr] = useState<{ email?: string; password?: string; slug?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  const signInDemo = (em: string) => {
    const e = em.trim().toLowerCase();
    if (e === ADMIN_EMAIL) {
      demo.setRole("super_admin");
      navigate({ to: "/admin" });
      return true;
    }
    const tenant = data.tenants.find((tn) => tn.email.toLowerCase() === e);
    if (tenant) {
      if (tenant.status !== "active") {
        setErr({
          form: t(
            "This café's subscription is suspended. Contact CafeHub support.",
            "اشتراك هذا المقهى معلّق. تواصل مع دعم CafeHub.",
          ),
        });
        return false;
      }
      demo.patchSession({
        cafeId: tenant.cafeId,
        branchId: data.branches.find((b) => b.cafeId === tenant.cafeId)?.id ?? "",
      });
      demo.setRole("owner");
      navigate({ to: "/owner" });
      return true;
    }
    const staff = data.staff.find((s) => s.email.toLowerCase() === e);
    if (staff) {
      if (!staff.active) {
        setErr({ form: t("This staff account is inactive.", "حساب الموظف غير نشط.") });
        return false;
      }
      const role = ["barista", "kitchen"].includes(staff.role) ? "barista" : "captain";
      demo.patchSession({ cafeId: staff.cafeId });
      demo.setRole(role, { staffId: staff.id, branchId: staff.branchIds[0] });
      navigate({ to: role === "barista" ? "/staff/kitchen" : "/staff" });
      return true;
    }
    const req = data.requests.find((r) => r.email.toLowerCase() === e);
    if (req) {
      toast.info(t("Your café isn't ready yet — here is its current status.", "مقهاك لم يجهز بعد — هذه حالته الحالية."));
      navigate({ to: "/onboarding/$requestId", params: { requestId: req.id } });
      return true;
    }
    setErr({ form: t("We couldn't find an account with that email.", "لم نجد حسابًا بهذا البريد.") });
    return false;
  };

  const signInApi = async () => {
    const cleanEmail = email.trim();
    const cleanSlug = tenantSlug.trim().toLowerCase();
    try {
      if (accountType === "admin") {
        await loginAdmin({ email: cleanEmail, password });
        navigate({ to: "/admin" });
        return;
      }
      if (!isValidTenantSlug(cleanSlug)) {
        setErr({ slug: t("Enter a valid café slug (letters, numbers, hyphens).", "أدخل معرف المقهى بشكل صحيح (حروف وأرقام وشرطات).") });
        return;
      }
      await loginTenant(cleanSlug, { email: cleanEmail, password });
      const me = await getMe(cleanSlug);
      if (isOwnerPortalUser(me)) {
        navigate({ to: "/owner" });
        return;
      }
      const roles = (me.roles ?? []).map((r) => r.toLowerCase());
      const isBarista = roles.some((r) => /barista|kitchen/i.test(r));
      navigate({ to: isBarista ? "/staff/kitchen" : "/staff" });
    } catch (error) {
      if (error instanceof ApiError) {
        setErr({ form: error.toUserMessage(lang) });
      } else {
        setErr({ form: t("Sign in failed. Please try again.", "فشل تسجيل الدخول. حاول مجددًا.") });
      }
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n: typeof err = {};
    if (isApiAuth && accountType === "tenant" && !isValidTenantSlug(tenantSlug.trim().toLowerCase())) {
      n.slug = t("Enter your café slug.", "أدخل معرف المقهى.");
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) n.email = t("Enter a valid email address.", "أدخل بريدًا إلكترونيًا صحيحًا.");
    if (password.length < 6)
      n.password = isApiAuth
        ? t("Enter your password.", "أدخل كلمة المرور.")
        : t(
            "Enter your password (any 6+ characters in the demo).",
            "أدخل كلمة المرور (أي 6 أحرف أو أكثر في العرض).",
          );
    setErr(n);
    if (Object.keys(n).length) return;
    setBusy(true);
    if (isApiAuth) {
      void signInApi().finally(() => setBusy(false));
      return;
    }
    window.setTimeout(() => {
      setBusy(false);
      signInDemo(email);
    }, 700);
  };

  const quick = [
    { email: "karim@rawaq.cafe", label: t("Owner · Rawaq Café", "صاحب المقهى · رواق") },
    { email: "omar@rawaq.cafe", label: t("Captain · Omar (Zamalek)", "كابتن · عمر (الزمالك)") },
    { email: "mariam@rawaq.cafe", label: t("Barista · Mariam (Zamalek)", "باريستا · مريم (الزمالك)") },
    { email: ADMIN_EMAIL, label: t("CafeHub Super Admin", "مدير منصة CafeHub") },
    ...data.tenants
      .filter((tn) => tn.requestId && !["ten_rawaq", "ten_beit", "ten_kahwa", "ten_sukkar"].includes(tn.id))
      .map((tn) => ({ email: tn.email, label: t(`Owner · ${tn.name}`, `صاحب المقهى · ${tn.name}`) })),
  ];

  return (
    <AuthLayout>
      <h1 className="text-3xl font-bold text-ink">{t("Sign in", "تسجيل الدخول")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {t("For café owners and staff of provisioned cafés.", "لأصحاب وموظفي المقاهي المفعّلة.")}
      </p>
      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        {err.form && (
          <p className="row-in rounded-xl bg-danger-soft p-3 text-sm font-medium text-destructive" role="alert">
            {err.form}
          </p>
        )}
        {isApiAuth && (
          <div className="space-y-4">
            <div role="tablist" aria-label={t("Account type", "نوع الحساب")} className="grid grid-cols-2 rounded-xl border border-border bg-muted p-1">
              {(["tenant", "admin"] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  role="tab"
                  aria-selected={accountType === kind}
                  onClick={() => { setAccountType(kind); setErr({}); }}
                  className={`press rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${accountType === kind ? "bg-card text-ink shadow-card" : "text-muted-foreground hover:text-ink"}`}
                >
                  {kind === "tenant" ? t("Café Owner / Staff", "صاحب مقهى / موظف") : t("Platform Admin", "مدير المنصة")}
                </button>
              ))}
            </div>
            {accountType === "tenant" && (
              <Field
                label={t("Café slug", "معرف المقهى")}
                htmlFor="tenant-slug"
                error={err.slug}
                required
              >
                <Input
                  id="tenant-slug"
                  type="text"
                  dir="ltr"
                  placeholder={t("your-cafe-slug", "your-cafe-slug")}
                  value={tenantSlug}
                  onChange={(e) => {
                    setTenantSlug(e.target.value);
                    setErr((prev) => ({ ...prev, slug: undefined }));
                  }}
                  aria-invalid={!!err.slug}
                />
              </Field>
            )}
          </div>
        )}
        <Field label={t("Email", "البريد الإلكتروني")} htmlFor="email" error={err.email} required>
          <Input
            id="email"
            type="email"
            dir="ltr"
            placeholder={t("name@example.com", "name@example.com")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            aria-invalid={!!err.email}
          />
        </Field>
        <Field label={t("Password", "كلمة المرور")} htmlFor="pw" error={err.password} required>
          <div className="relative">
            <Input
              id="pw"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              aria-invalid={!!err.password}
              className="pe-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? t("Hide password", "إخفاء كلمة المرور") : t("Show password", "إظهار كلمة المرور")}
              className="absolute end-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-ink"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>
        <div className="flex items-center justify-between">
          <Link to="/forgot-password" className="text-sm font-semibold text-secondary hover:underline">
            {t("Forgot password?", "نسيت كلمة المرور؟")}
          </Link>
          <Button type="submit" variant="hero" size="lg" disabled={busy} className="min-w-32">
            {busy ? <Loader2 className="animate-spin" /> : <LogIn className="flip-rtl" />}
            {t("Sign in", "دخول")}
          </Button>
        </div>
        <p className="border-t border-border/60 pt-4 text-center text-sm text-muted-foreground">
          {t("New café on CafeHub?", "مقهى جديد على CafeHub؟")}{" "}
          <Link to="/get-started" className="font-semibold text-secondary hover:underline">
            {t("Create café account", "إنشاء حساب مقهى")}
          </Link>
        </p>
      </form>
      {!isApiAuth && (
        <div className="mt-10 rounded-2xl border border-dashed border-border bg-tint p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-bold">{t("Demo accounts", "حسابات العرض")}</p>
            <DemoTag />
          </div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {quick.map((q) => (
              <li key={q.email}>
                <button
                  type="button"
                  onClick={() => signInDemo(q.email)}
                  className="press w-full rounded-xl border border-border bg-card px-3 py-2.5 text-start text-sm hover:bg-accent"
                >
                  <span className="block font-semibold">{q.label}</span>
                  <span className="block truncate text-xs text-muted-foreground" dir="ltr">
                    {q.email}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            {t("No real authentication — this only switches the demo role.", "لا توجد مصادقة حقيقية — هذا يبدّل دور العرض فقط.")}{" "}
            {L({ en: "", ar: "" })}
          </p>
        </div>
      )}
    </AuthLayout>
  );
}
