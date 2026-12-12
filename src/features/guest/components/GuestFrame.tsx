import type { ReactNode } from "react";
import { CupMark } from "@/shared/components/brand/Logo";
import { LanguageSwitch } from "@/shared/components/brand/LanguageSwitch";
import { useI18n } from "@/i18n";
import type { Cafe, Table } from "@/state/demo/types";

/** Mobile-first guest shell: café header + table chip. */
export function GuestFrame({ cafe, table, children, right }: { cafe: Cafe; table?: Table; children: ReactNode; right?: ReactNode }) {
  const { t, L } = useI18n();
  return (
    <div className="min-h-screen bg-cream-gradient">
      <div className="mx-auto min-h-screen max-w-xl bg-background shadow-card sm:border-x">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b bg-background/90 px-4 py-3 backdrop-blur">
          <span className="grid size-10 place-items-center rounded-xl bg-primary text-sand"><CupMark className="size-5" /></span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold leading-tight">{L(cafe.name)}</p>
            {table && <p className="text-xs text-muted-foreground">{t("Table", "طاولة")} <span className="num font-semibold text-foreground">{table.label}</span></p>}
          </div>
          {right}
          <LanguageSwitch className="px-2 text-xs" />
        </header>
        {children}
      </div>
    </div>
  );
}

export function GuestMessage({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="page-enter flex min-h-[70vh] flex-col items-center justify-center px-8 text-center">
      <span className="grid size-16 place-items-center rounded-2xl bg-chip text-secondary">{icon}</span>
      <h1 className="mt-5 text-xl font-bold">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
