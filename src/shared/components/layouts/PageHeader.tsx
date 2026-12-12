import type { ReactNode } from "react";
import { ChevronDown, Info, type LucideIcon } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/shared/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/components/ui/tooltip";
import { usePersistentState } from "@/shared/hooks/use-persistent-state";
import { useSeenOnce } from "@/shared/hooks/use-seen-once";
import { useI18n } from "@/i18n";
import { cn } from "@/shared/utils/cn";

export function PageHeader({ title, description, actions, eyebrow, className }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-6 flex flex-col gap-4 sm:mb-8 lg:flex-row lg:items-end lg:justify-between", className)}>
      <div className="min-w-0">
        {eyebrow && <div className="mb-2">{eyebrow}</div>}
        <h1 className="text-2xl font-bold leading-tight text-ink sm:text-[1.75rem]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground sm:text-[15px]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 lg:max-w-md lg:justify-end">{actions}</div>}
    </div>
  );
}

/** Inline “how is this calculated?” tooltip used next to metric titles. */
export function InfoTip({ text, className }: { text: string; className?: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button type="button" className={cn("inline-grid size-6 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground", className)} aria-label={text}>
          <Info className="size-3.5" />
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs leading-relaxed">{text}</TooltipContent>
    </Tooltip>
  );
}

/**
 * The one card container used across Owner and Admin. Pass `collapseId` to let the user fold the
 * section; the choice is remembered on this device.
 */
export function Section({ title, description, actions, children, className, icon: Icon, info, collapseId, bodyClassName }: {
  title?: ReactNode; description?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string;
  icon?: LucideIcon; info?: string; collapseId?: string; bodyClassName?: string;
}) {
  const { t } = useI18n();
  const [open, setOpen] = usePersistentState<boolean>(collapseId ? `section:${collapseId}` : undefined, true);
  const seen = useSeenOnce<HTMLElement>();
  const head = (title || actions) && (
    <div className={cn("flex items-start justify-between gap-3", (open || !collapseId) && "mb-5")}>
      <div className="flex min-w-0 flex-1 items-start gap-3">
        {Icon && <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-chip text-secondary"><Icon className="size-[18px]" /></span>}
        <div className="min-w-0">
          {title && <h2 className="flex items-center gap-1 text-[15px] font-bold leading-6 text-ink">{title}{info && <InfoTip text={info} />}</h2>}
          {description && <p className="text-xs text-muted-foreground sm:text-[13px]">{description}</p>}
          {/* In narrow cards the actions drop under the title so the heading keeps its width. */}
          {actions && (open || !collapseId) && <div className="mt-2 flex flex-wrap items-center gap-1 @md/section:hidden">{actions}</div>}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {actions && (open || !collapseId) && <div className="hidden items-center gap-1 @md/section:flex">{actions}</div>}
        {collapseId && (
          <CollapsibleTrigger asChild>
            <button type="button" className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" aria-label={open ? t("Collapse section", "طي القسم") : t("Expand section", "توسيع القسم")}>
              <ChevronDown className={cn("size-4 transition-transform duration-300", !open && "-rotate-90 rtl:rotate-90")} />
            </button>
          </CollapsibleTrigger>
        )}
      </div>
    </div>
  );
  if (!collapseId) {
    return (
      <section ref={seen} className={cn("section-reveal @container/section surface-card p-5 sm:p-6", className)}>
        {head}
        <div className={bodyClassName}>{children}</div>
      </section>
    );
  }
  return (
    <Collapsible asChild open={open} onOpenChange={setOpen}>
      <section ref={seen} className={cn("section-reveal @container/section surface-card p-5 sm:p-6", className)}>
        {head}
        <CollapsibleContent className="collapsible-anim"><div className={bodyClassName}>{children}</div></CollapsibleContent>
      </section>
    </Collapsible>
  );
}
