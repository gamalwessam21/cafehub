import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronsLeft, Menu, type LucideIcon } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/shared/components/ui/sheet";
import { Button } from "@/shared/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/components/ui/tooltip";
import { CupMark } from "@/shared/components/brand/Logo";
import { LanguageSwitch } from "@/shared/components/brand/LanguageSwitch";
import { useI18n } from "@/i18n";
import { cn } from "@/shared/utils/cn";

export interface NavItem { to: string; label: string; icon: LucideIcon; exact?: boolean; badge?: number }
export interface NavGroup { label?: string; items: NavItem[] }

export function AppShell({
  groups, title, subtitle, children, headerExtra, notifications, bottomNav, footer,
}: {
  groups: NavGroup[]; title: string; subtitle?: string; children: ReactNode; headerExtra?: ReactNode;
  notifications?: ReactNode; bottomNav?: NavItem[]; footer?: ReactNode;
}) {
  const { t, dir } = useI18n();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (it: NavItem) => (it.exact ? pathname === it.to : pathname === it.to || pathname.startsWith(it.to + "/"));

  const nav = (compact: boolean, onNavigate?: () => void) => (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4" aria-label={title}>
      {groups.map((g, gi) => (
        <div key={gi}>
          {g.label && !compact && <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.12em] text-on-dark/45">{g.label}</p>}
          <ul className="space-y-1">
            {g.items.map((it) => {
              const active = isActive(it);
              const Icon = it.icon;
              const link = (
                <Link
                  to={it.to}
                  onClick={onNavigate}
                  className={cn(
                    "group relative flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-200",
                    active ? "bg-secondary text-secondary-foreground shadow-card" : "text-on-dark/75 hover:bg-sidebar-accent hover:text-on-dark",
                    compact && "justify-center px-0",
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon className="size-[18px] shrink-0" aria-hidden />
                  {!compact && <span className="truncate">{it.label}</span>}
                  {!!it.badge && (
                    <span className={cn("num grid min-w-5 place-items-center rounded-full bg-sand px-1.5 text-[11px] font-bold text-primary", compact ? "absolute -top-1 end-0.5" : "ms-auto")}>{it.badge}</span>
                  )}
                </Link>
              );
              return (
                <li key={it.to}>
                  {compact ? (
                    <Tooltip><TooltipTrigger asChild>{link}</TooltipTrigger><TooltipContent side={dir === "rtl" ? "left" : "right"}>{it.label}</TooltipContent></Tooltip>
                  ) : link}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const brand = (compact: boolean) => (
    <div className={cn("flex h-16 items-center gap-2.5 border-b border-sidebar-border px-5", compact && "justify-center px-0")}>
      <Link to="/" className="flex items-center gap-2.5" aria-label="CafeHub">
        <CupMark className="size-7 shrink-0 text-sand" />
        {!compact && (
          <span className="min-w-0 leading-tight">
            <span className="block font-display text-[15px] font-bold tracking-tight text-on-dark" dir="ltr">CAFE HUB</span>
            <span className="block truncate text-[11px] text-on-dark/60">{subtitle}</span>
          </span>
        )}
      </Link>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className={cn("sticky top-0 hidden h-screen shrink-0 flex-col bg-sidebar text-sidebar-foreground transition-[width] duration-300 ease-[var(--ease-premium)] lg:flex", collapsed ? "w-[76px]" : "w-64")}>
        {brand(collapsed)}
        {nav(collapsed)}
        {!collapsed && footer && <div className="border-t border-sidebar-border p-3">{footer}</div>}
        <button onClick={() => setCollapsed((c) => !c)} className="flex h-12 items-center justify-center gap-2 border-t border-sidebar-border text-xs font-semibold text-on-dark/60 transition-colors hover:text-on-dark" aria-label={collapsed ? t("Expand sidebar", "توسيع القائمة") : t("Collapse sidebar", "طي القائمة")}>
          <ChevronsLeft className={cn("size-4 transition-transform duration-300", (collapsed ? dir !== "rtl" : dir === "rtl") && "rotate-180")} />
          {!collapsed && t("Collapse", "طي")}
        </button>
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side={dir === "rtl" ? "right" : "left"} className="flex w-72 flex-col border-0 bg-sidebar p-0 text-sidebar-foreground [&>button]:text-on-dark">
          <SheetTitle className="sr-only">{title}</SheetTitle>
          {brand(false)}
          {nav(false, () => setMobileOpen(false))}
          {footer && <div className="border-t border-sidebar-border p-3">{footer}</div>}
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border bg-card/90 px-3 backdrop-blur sm:px-6">
          <Button variant="ghost" size="icon" className={cn("lg:hidden", bottomNav && "hidden sm:inline-flex")} onClick={() => setMobileOpen(true)} aria-label={t("Open navigation", "فتح القائمة")}>
            <Menu />
          </Button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-ink sm:text-base">{title}</p>
          </div>
          {headerExtra}
          <LanguageSwitch className="hidden sm:inline-flex" />
          {notifications}
        </header>
        <main className={cn("page-enter flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8", bottomNav && "pb-28 sm:pb-8")}><div className="mx-auto w-full max-w-[90rem]">{children}</div></main>
      </div>

      {bottomNav && (
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden" aria-label={title}>
          <ul className="grid" style={{ gridTemplateColumns: `repeat(${bottomNav.length}, minmax(0,1fr))` }}>
            {bottomNav.map((it) => {
              const active = isActive(it);
              const Icon = it.icon;
              return (
                <li key={it.to}>
                  <Link to={it.to} className={cn("relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold", active ? "text-secondary" : "text-muted-foreground")}>
                    <Icon className="size-5" />
                    {it.label}
                    {!!it.badge && <span className="num absolute top-2 start-1/2 ms-2 grid min-w-4 place-items-center rounded-full bg-secondary px-1 text-[10px] text-secondary-foreground">{it.badge}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
