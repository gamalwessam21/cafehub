import { Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowRight, Lightbulb, TrendingUp } from "lucide-react";
import { useI18n } from "@/i18n";
import type { Insight } from "@/state/demo/selectors";
import { cn } from "@/shared/utils/cn";

const MODULES: Record<string, [string, string]> = {
  "/owner/reports": ["Open reports", "فتح التقارير"],
  "/owner/menu": ["Open menu", "فتح القائمة"],
  "/owner/orders": ["Open orders", "فتح الطلبات"],
  "/owner/inventory": ["Open inventory", "فتح المخزون"],
  "/owner/wifi": ["Open WiFi", "فتح الواي فاي"],
  "/owner/payments": ["Open payments", "فتح المدفوعات"],
};
function moduleLabel(href: string, t: (en: string, ar: string) => string) {
  const m = MODULES[href];
  return m ? t(m[0], m[1]) : t("Open", "فتح");
}

export function InsightCard({ insight, compact, delay = 0 }: { insight: Insight; compact?: boolean; delay?: number }) {
  const { t, L, pct } = useI18n();
  const Icon = insight.severity === "warning" ? AlertTriangle : insight.severity === "opportunity" ? TrendingUp : Lightbulb;
  return (
    <article className="hover-lift row-in surface-card flex flex-col p-5" style={{ animationDelay: `${delay}ms` }}>
      <div className="flex items-start gap-3">
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", insight.severity === "warning" ? "bg-warning-soft text-warning" : insight.severity === "opportunity" ? "bg-success-soft text-success" : "bg-info-soft text-info")}><Icon className="size-5" /></span>
        <div className="min-w-0 flex-1">
          <h3 className="font-bold leading-snug">{L(insight.title)}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{L(insight.observed)}</p>
        </div>
      </div>
      {compact && (
        <div className="mt-4 space-y-2 text-sm">
          {insight.evidence[0] && (
            <p className="flex items-center justify-between gap-2 rounded-xl bg-tint px-3 py-2"><span className="truncate text-xs text-muted-foreground">{L(insight.evidence[0].label)}</span><span className="num shrink-0 font-semibold" dir="auto">{insight.evidence[0].value}</span></p>
          )}
          <p><span className="font-semibold">{t("Suggested: ", "المقترح: ")}</span><span className="text-muted-foreground">{L(insight.action)}</span></p>
        </div>
      )}
      {!compact && (
        <>
          <dl className="mt-4 grid gap-2 rounded-xl bg-tint p-3 text-sm sm:grid-cols-2">
            {insight.evidence.map((e, i) => (
              <div key={i} className="flex items-center justify-between gap-2"><dt className="truncate text-xs text-muted-foreground">{L(e.label)}</dt><dd className="num shrink-0 font-semibold" dir="auto">{e.value}</dd></div>
            ))}
          </dl>
          <div className="mt-4 space-y-2 text-sm">
            <p><span className="font-semibold">{t("Why it matters: ", "لماذا يهم: ")}</span><span className="text-muted-foreground">{L(insight.why)}</span></p>
            <p><span className="font-semibold">{t("Suggested action: ", "الإجراء المقترح: ")}</span>{L(insight.action)}</p>
          </div>
        </>
      )}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-4">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{t("Evidence strength", "قوة الدليل")}</span>
          <span className="h-1.5 w-16 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-secondary" style={{ width: `${insight.confidence * 100}%` }} /></span>
          <span className="num">{pct(Math.round(insight.confidence * 100))}</span>
        </div>
        {insight.href && <Link to={insight.href as "/owner"} className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline">{moduleLabel(insight.href, t)}<ArrowRight className="size-3 flip-rtl" /></Link>}
      </div>
    </article>
  );
}
