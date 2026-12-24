import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Bell, CheckCheck } from "lucide-react";
import { PageHeader, Section } from "@/shared/components/layouts/PageHeader";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { useOwnerScope } from "../hooks/scope";
import { Button } from "@/shared/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { useI18n } from "@/i18n";
import { demo } from "@/state/demo/store";
import { cn } from "@/shared/utils/cn";
import { resolveDomainSource } from "@/backend/config/data-source.config";

export function OwnerNotificationsPage() {
  const isApi = resolveDomainSource("owner") === "api";
  if (isApi) return <ApiOwnerNotifications />;
  return <DemoOwnerNotifications />;
}

function ApiOwnerNotifications() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader
        title={t("Notifications", "الإشعارات")}
        description={t("Tenant notifications center.", "مركز إشعارات المقهى.")}
      />
      <Section>
        <EmptyState
          icon={Bell}
          title={t("No live notifications endpoint available", "لا تتوفر خدمة إشعارات مباشرة حاليًا")}
          description={t(
            "The live backend API does not expose a tenant notifications feed yet. Check Orders, Payments, and Inventory for real-time updates.",
            "لا يوفّر خادم API الحالي مسارًا لإشعارات المقهى بعد. راجع الطلبات والمدفوعات والمخزون لمتابعة التحديثات المباشرة.",
          )}
        />
      </Section>
    </>
  );
}

function DemoOwnerNotifications() {
  const { t, L, relative, dateTime } = useI18n();
  const { data, cafe } = useOwnerScope();
  const [tab, setTab] = useState<"all" | "unread">("all");
  const all = data.notifications.filter((n) => n.audience === "owner" && (!n.scopeId || n.scopeId === cafe.id)).slice().sort((a, b) => b.at.localeCompare(a.at));
  const list = tab === "unread" ? all.filter((n) => !n.read) : all;
  const unread = all.filter((n) => !n.read).length;
  return (
    <>
      <PageHeader title={t("Notifications", "الإشعارات")} description={t("New orders, payment issues, stock alerts and platform notices for your café.", "الطلبات الجديدة ومشكلات الدفع وتنبيهات المخزون وإشعارات المنصة لمقهاك.")}
        actions={<Button variant="outline" disabled={!unread} onClick={() => demo.markAllRead("owner", cafe.id)}><CheckCheck />{t("Mark all as read", "تعليم الكل كمقروء")}</Button>} />
      <Section>
        <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className="mb-4">
          <TabsList className="rounded-xl"><TabsTrigger value="all">{t("All", "الكل")}</TabsTrigger><TabsTrigger value="unread">{t("Unread", "غير المقروء")} <span className="num ms-1 rounded-full bg-sand px-1.5 text-[11px] font-bold text-primary">{unread}</span></TabsTrigger></TabsList>
        </Tabs>
        {list.length === 0 ? <EmptyState icon={Bell} title={tab === "unread" ? t("You're all caught up", "لا جديد") : t("No notifications yet", "لا إشعارات بعد")} /> : (
          <ul className="divide-y divide-border">
            {list.map((n) => (
              <li key={n.id} className={cn("row-in flex items-start gap-3 py-3", !n.read && "bg-tint/60 -mx-3 rounded-xl px-3")}>
                <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-border" : "bg-secondary")} aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{L(n.title)}</p>
                  <p className="text-sm text-muted-foreground">{L(n.body)}</p>
                  <p className="num mt-0.5 text-xs text-muted-foreground" title={dateTime(n.at)}>{relative(n.at)}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center">
                  {n.href && <Button asChild variant="ghost" size="sm"><Link to={n.href as "/owner"} onClick={() => demo.markRead(n.id)}>{t("Open", "فتح")}<ArrowRight className="flip-rtl" /></Link></Button>}
                  {!n.read && <Button variant="ghost" size="sm" onClick={() => demo.markRead(n.id)}>{t("Mark read", "تعليم كمقروء")}</Button>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}
