import { Bell } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover";
import { Button } from "@/shared/components/ui/button";
import { useI18n } from "@/i18n";
import { useData } from "@/state/demo/hooks";
import { demo } from "@/state/demo/store";
import type { AppNotification } from "@/state/demo/types";
import { cn } from "@/shared/utils/cn";
import { getActiveDataSourceMode } from "@/backend/config/data-source.config";

export function NotificationsBell({ audience, scopeId }: { audience: AppNotification["audience"]; scopeId?: string }) {
  const { t, L, relative } = useI18n();
  const isApi = getActiveDataSourceMode() === "api";
  const data = useData();
  const list = isApi ? [] : data.notifications.filter((n) => n.audience === audience && (!scopeId || n.scopeId === scopeId)).slice(0, 12);
  const unread = list.filter((n) => !n.read).length;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={t(`Notifications (${unread} unread)`, `الإشعارات (${unread} غير مقروء)`)}>
          <Bell className={cn(unread > 0 && "ring-alert")} key={unread} />
          {unread > 0 && <span className="num absolute end-1.5 top-1.5 grid min-w-4 place-items-center rounded-full bg-secondary px-1 text-[10px] font-bold text-secondary-foreground">{unread}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(92vw,360px)] rounded-2xl p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="text-sm font-bold">{t("Notifications", "الإشعارات")}</p>
          {unread > 0 && <button className="text-xs font-semibold text-secondary hover:underline" onClick={() => demo.markAllRead(audience, scopeId)}>{t("Mark all read", "تعليم الكل كمقروء")}</button>}
        </div>
        <ul className="max-h-[60vh] overflow-y-auto">
          {list.length === 0 && <li className="px-4 py-8 text-center text-sm text-muted-foreground">{t("You're all caught up.", "لا توجد إشعارات جديدة.")}</li>}
          {list.map((n) => {
            const body = (
              <div className={cn("flex gap-3 px-4 py-3 transition-colors hover:bg-muted", !n.read && "bg-tint")}>
                <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-border" : "bg-secondary")} />
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{L(n.title)}</p>
                  <p className="text-xs text-muted-foreground">{L(n.body)}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{relative(n.at)}</p>
                </div>
              </div>
            );
            return (
              <li key={n.id} onClick={() => demo.markRead(n.id)} className="border-b last:border-0">
                {n.href ? <Link to={n.href}>{body}</Link> : body}
              </li>
            );
          })}
        </ul>
        {!isApi && <p className="border-t px-4 py-2 text-center text-[11px] text-muted-foreground">{t("Demo notifications — nothing is sent.", "إشعارات تجريبية — لا يتم إرسال شيء.")}</p>}
      </PopoverContent>
    </Popover>
  );
}
