import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Info, MailCheck } from "lucide-react";
import { AuthLayout } from "@/shared/components/layouts/AuthLayout";
import { Field } from "@/shared/components/ui/Field";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { useI18n } from "@/i18n";
import { resolveDomainSource } from "@/backend/config/data-source.config";

export function ForgotPasswordPage() {
  const { t } = useI18n();
  const isApiAuth = resolveDomainSource("auth") === "api";
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);

  if (isApiAuth) {
    return (
      <AuthLayout>
        <span className="grid size-14 place-items-center rounded-2xl bg-chip text-secondary">
          <Info className="size-7" />
        </span>
        <h1 className="mt-5 text-2xl font-bold">{t("Password reset", "إعادة تعيين كلمة المرور")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t(
            "Self-service password reset is not exposed by the current backend API. Please contact your café owner or CafeHub support to reset your credentials.",
            "إعادة تعيين كلمة المرور الذاتية غير متاحة في واجهة الخادم الحالية. يرجى التواصل مع صاحب المقهى أو دعم CafeHub.",
          )}
        </p>
        <Button asChild className="mt-6">
          <Link to="/login">{t("Back to sign in", "العودة لتسجيل الدخول")}</Link>
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      {sent ? (
        <div className="page-enter">
          <span className="icon-pop grid size-14 place-items-center rounded-2xl bg-success-soft text-success">
            <MailCheck className="size-7" />
          </span>
          <h1 className="mt-5 text-2xl font-bold">{t("Check your inbox", "تفقد بريدك")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t(`If an account exists for ${email}, a reset link has been sent.`, `إذا كان هناك حساب لـ ${email}، فقد أرسلنا رابط إعادة التعيين.`)}
          </p>
          <DemoTag className="mt-3" label={t("Simulated — no email is sent", "تجريبي — لا يتم إرسال بريد")} />
          <Button asChild className="mt-6">
            <Link to="/login">{t("Back to sign in", "العودة لتسجيل الدخول")}</Link>
          </Button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!/^\S+@\S+\.\S+$/.test(email)) {
              setErr(t("Enter a valid email address.", "أدخل بريدًا إلكترونيًا صحيحًا."));
              return;
            }
            setSent(true);
          }}
          noValidate
          className="space-y-5"
        >
          <h1 className="text-3xl font-bold">{t("Reset your password", "إعادة تعيين كلمة المرور")}</h1>
          <p className="text-sm text-muted-foreground">{t("Enter the email you registered with.", "أدخل البريد الذي سجلت به.")}</p>
          <Field label={t("Email", "البريد الإلكتروني")} htmlFor="email" error={err} required>
            <Input
              id="email"
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErr("");
              }}
              aria-invalid={!!err}
            />
          </Field>
          <div className="flex items-center justify-between">
            <Link to="/login" className="text-sm font-semibold text-muted-foreground hover:text-ink">
              {t("Back", "رجوع")}
            </Link>
            <Button type="submit" variant="hero" size="lg">
              {t("Send reset link", "إرسال الرابط")}
            </Button>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}
