import type { ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Lock, Loader2 } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { useI18n } from "@/i18n";
import { useSession } from "@/state/demo/hooks";
import { demo } from "@/state/demo/store";
import type { Role } from "@/state/demo/types";
import { ROLE_META, roleHome } from "@/features/demo/components/DemoSwitcher";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { hasActiveSession } from "@/backend/auth/auth-session";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { isOwnerPortalUser } from "@/backend/tenant/branch-context";
import { useTenantMeQuery } from "@/backend/query/use-api-queries";

/** Prevents a role from seeing another role's private workspace. */
export function RoleGate({ allow, children }: { allow: Role[]; children: ReactNode }) {
  const session = useSession();
  const { t } = useI18n();
  const navigate = useNavigate();
  const isApiAuth = resolveDomainSource("auth") === "api";
  const needsAdmin = allow.includes("super_admin") && allow.length === 1;
  const wantsOwnerOnly = allow.includes("owner") && !allow.includes("captain") && !allow.includes("barista");
  const slug = getActiveTenantSlug();
  const hasTenantSession = isApiAuth && !needsAdmin && hasActiveSession("tenant", slug ?? undefined);
  const meQ = useTenantMeQuery(slug, hasTenantSession);

  if (isApiAuth) {
    const authenticated = needsAdmin ? hasActiveSession("admin") : hasTenantSession;

    if (authenticated) {
      if (!needsAdmin && wantsOwnerOnly) {
        // Wait for /me before mounting Owner routes so Staff never trigger 403 dashboard calls.
        if (meQ.isLoading) {
          return (
            <div className="flex min-h-screen items-center justify-center bg-hero px-4">
              <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-6 py-4 text-sm font-medium text-muted-foreground shadow-card">
                <Loader2 className="size-4 animate-spin text-secondary" />
                {t("Verifying workspace access…", "جارٍ التحقق من صلاحية الوصول…")}
              </div>
            </div>
          );
        }
        if (meQ.data && !isOwnerPortalUser(meQ.data)) {
          return (
            <div className="flex min-h-screen items-center justify-center bg-hero px-4">
              <div className="surface-card w-full max-w-md p-8 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-chip text-secondary">
                  <Lock className="size-6" />
                </span>
                <h1 className="mt-5 text-xl font-bold">{t("Access restricted", "الوصول مقيد")}</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  {t(
                    "Your account does not have Owner permissions for this portal.",
                    "حسابك لا يملك صلاحيات المالك للوصول إلى هذه البوابة.",
                  )}
                </p>
                <div className="mt-6 flex justify-center">
                  <Button onClick={() => navigate({ to: "/staff" })}>
                    {t("Go to Staff workspace", "الانتقال لمساحة الموظفين")}
                  </Button>
                </div>
              </div>
            </div>
          );
        }
      }
      return <>{children}</>;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-hero px-4">
        <div className="surface-card w-full max-w-md p-8 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-chip text-secondary">
            <Lock className="size-6" />
          </span>
          <h1 className="mt-5 text-xl font-bold">{t("Sign in required", "يلزم تسجيل الدخول")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t(
              "Your session is missing or has expired. Sign in to access this workspace.",
              "جلستك غير موجودة أو منتهية الصلاحية. سجّل الدخول للوصول إلى هذه المساحة.",
            )}
          </p>
          <div className="mt-6 flex justify-center">
            <Button onClick={() => navigate({ to: "/login" })}>{t("Go to sign in", "الانتقال لتسجيل الدخول")}</Button>
          </div>
        </div>
      </div>
    );
  }

  if (allow.includes(session.role)) return <>{children}</>;
  const target = allow[0];
  const m = ROLE_META[target];
  const cur = ROLE_META[session.role];
  return (
    <div className="flex min-h-screen items-center justify-center bg-hero px-4">
      <div className="surface-card w-full max-w-md p-8 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-chip text-secondary"><Lock className="size-6" /></span>
        <h1 className="mt-5 text-xl font-bold">{t(`This area is for ${m.en}`, `هذه المساحة مخصصة لـ ${m.ar}`)}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t(`You're currently signed in as ${cur.en}. In the real product this page would require a ${m.en} account.`, `أنت مسجل حاليًا كـ ${cur.ar}. في المنتج الفعلي تتطلب هذه الصفحة حساب ${m.ar}.`)}
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-center">
          <Button onClick={() => demo.setRole(target)}>{t(`Switch to ${m.en} (demo)`, `التبديل إلى ${m.ar} (تجريبي)`)}</Button>
          <Button variant="outline" onClick={() => navigate(roleHome(session.role) as never)}>{t("Back to my workspace", "العودة لمساحتي")}</Button>
        </div>
      </div>
    </div>
  );
}
