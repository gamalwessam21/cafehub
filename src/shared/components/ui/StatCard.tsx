import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/components/ui/tooltip";
import { CountUp } from "@/shared/components/brand/CountUp";
import { cn } from "@/shared/utils/cn";

export interface Delta { value: string; up: boolean }

/** KPI card: label + icon, main value, comparison and a calculation tooltip. One accent tone for the lead metric. */
export function StatCard({ icon: Icon, label, value, format, hint, delta, deltaLabel, sub, tone = "default", className, delay = 0 }: {
  icon: LucideIcon; label: string; value: number; format: (n: number) => string; hint?: string;
  delta?: Delta | null; deltaLabel?: string; sub?: string; tone?: "default" | "dark"; className?: string; delay?: number;
}) {
  const dark = tone === "dark";
  return (
    <div
      className={cn(
        "hover-lift row-in flex min-w-0 flex-col rounded-2xl border p-4 sm:p-5",
        dark ? "border-transparent bg-espresso-gradient text-on-dark shadow-soft" : "border-border bg-card shadow-card",
        className,
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center gap-3">
        <span className={cn("hidden size-9 shrink-0 place-items-center rounded-xl min-[400px]:grid", dark ? "bg-sidebar-accent text-sand" : "bg-chip text-secondary")}><Icon className="size-[18px]" /></span>
        <p className={cn("line-clamp-2 min-w-0 flex-1 text-[13px] font-medium leading-snug", dark ? "text-on-dark/80" : "text-muted-foreground")}>{label}</p>
        {hint && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button type="button" className={cn("grid size-6 place-items-center rounded-full transition-colors", dark ? "text-on-dark/60 hover:bg-sidebar-accent hover:text-on-dark" : "text-muted-foreground hover:bg-muted hover:text-foreground")} aria-label={hint}><Info className="size-3.5" /></button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs leading-relaxed">{hint}</TooltipContent>
          </Tooltip>
        )}
      </div>
      <p className="mt-3 text-xl font-bold leading-tight tracking-tight sm:mt-4 sm:text-[1.6rem]"><CountUp value={value} format={format} /></p>
      <div className="mt-2 flex min-h-5 flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        {delta ? (
          <span className={cn("num inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold", delta.up ? (dark ? "bg-sidebar-accent text-sand" : "bg-success-soft text-success") : (dark ? "bg-sidebar-accent text-on-dark" : "bg-danger-soft text-danger"))}>
            {delta.up ? <ArrowUpRight className="flip-rtl size-3.5" /> : <ArrowDownRight className="flip-rtl size-3.5" />}
            {delta.value}
          </span>
        ) : null}
        {deltaLabel && <span className={cn("hidden sm:inline", dark ? "text-on-dark/60" : "text-muted-foreground")}>{deltaLabel}</span>}
      </div>
      {sub && <p className={cn("mt-1 truncate text-xs", dark ? "text-on-dark/60" : "text-muted-foreground")}>{sub}</p>}
    </div>
  );
}
