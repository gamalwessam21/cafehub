import { useEffect, useMemo, useState } from "react";
import { BellRing, CheckCheck, ChefHat, Eye, Play, Volume2, VolumeX, Wifi, WifiOff } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/layouts/PageHeader";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { ApiOrderDetailSheet } from "@/components/orders/ApiOrderDetailSheet";
import { useStaffScope } from "../hooks/scope";
import { useNewOrderAlert } from "../hooks/useNewOrderAlert";
import { Button } from "@/shared/components/ui/button";
import { useI18n } from "@/i18n";
import { demo } from "@/state/demo/store";
import type { Order, OrderItem, Station } from "@/state/demo/types";
import { cn } from "@/shared/utils/cn";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { hasTenantPermission, resolveRequiredBranchId, useSelectedBranchFilter } from "@/backend/tenant/branch-context";
import { useTenantBranchesQuery, useTenantMeQuery, useTenantOrdersQuery } from "@/backend/query/use-api-queries";
import { adaptApiOrderFeedItem } from "@/backend/adapters/domain-adapters";
import { ApiError } from "@/backend/errors/api-error";

const NEXT: Record<OrderItem["lineStatus"], OrderItem["lineStatus"]> = { queued: "preparing", preparing: "ready", ready: "queued" };

function useNow(ms = 15000) {
  const [n, setN] = useState(Date.now());
  useEffect(() => { const iv = setInterval(() => setN(Date.now()), ms); return () => clearInterval(iv); }, [ms]);
  return n;
}

export function StaffKitchenPage() {
  const isApi = resolveDomainSource("staff") === "api";
  if (isApi) return <ApiStaffKitchen />;
  return <DemoStaffKitchen />;
}

function ApiStaffKitchen() {
  const { t, lang, relative } = useI18n();
  const slug = getActiveTenantSlug();
  const [branchFilter] = useSelectedBranchFilter(slug);
  const meQ = useTenantMeQuery(slug, true);
  const meBranchId = meQ.data?.branchId ?? null;
  const canReadBranches = hasTenantPermission(meQ.data, "branches.read");
  const canDecide = hasTenantPermission(meQ.data, "orders.accept") || hasTenantPermission(meQ.data, "orders.reject") || meQ.data?.userKind === "Owner";
  const branchesQ = useTenantBranchesQuery(slug, !meBranchId && canReadBranches);
  const branches = useMemo(() => branchesQ.data?.items ?? [], [branchesQ.data?.items]);
  const apiBranchId = useMemo(
    () => meBranchId || resolveRequiredBranchId(branchFilter, branches),
    [meBranchId, branchFilter, branches],
  );
  const ordersQ = useTenantOrdersQuery(slug, { BranchId: apiBranchId }, Boolean(apiBranchId));
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const errMsg = !slug
    ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
    : branchesQ.error instanceof ApiError
      ? branchesQ.error.toUserMessage(lang)
      : ordersQ.error instanceof ApiError
        ? ordersQ.error.toUserMessage(lang)
        : ordersQ.isError
          ? t("Failed to load kitchen queue.", "تعذر تحميل طلبات المطبخ.")
          : null;
  const apiOrders = useMemo(() => (ordersQ.data?.items ?? []).map(adaptApiOrderFeedItem), [ordersQ.data?.items]);

  return (
    <>
      <PageHeader
        title={t("Kitchen display", "شاشة المطبخ")}
        description={t("Live tickets with item details. Tap any ticket to inspect the full order.", "تذاكر المطبخ المباشرة مع تفاصيل الأصناف. اضغط على أي تذكرة لعرض الطلب كاملًا.")}
      />
      <ApiStatusBanner
        isLoading={(!meBranchId && branchesQ.isLoading) || (Boolean(apiBranchId) && ordersQ.isLoading)}
        errorMessage={errMsg}
        onRetry={() => void (apiBranchId ? ordersQ.refetch() : branchesQ.refetch())}
      />
      {!ordersQ.isLoading && !ordersQ.isError && apiOrders.length === 0 ? (
        <EmptyState icon={ChefHat} title={t("All caught up", "لا توجد تذاكر")} description={t("Orders appear here as soon as they arrive.", "تظهر الطلبات هنا فور وصولها.")} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {apiOrders.map((o) => (
            <li key={o.id} className="surface-card flex flex-col overflow-hidden">
              <div className="flex items-center justify-between bg-tint px-4 py-3">
                <div>
                  <p className="text-base font-bold">
                    {o.tableNumber ? `${t("Table", "طاولة")} ${o.tableNumber}` : o.serviceType}
                  </p>
                  <p className="num text-xs text-muted-foreground">
                    #{o.number}{o.customerName ? ` · ${o.customerName}` : ""} · {relative(o.submittedAt)}
                  </p>
                </div>
                <StatusBadge status={o.status} />
              </div>
              <ul className="flex-1 divide-y text-sm">
                {o.items.map((line, idx) => (
                  <li key={`${line.productName}-${idx}`} className="flex items-start gap-2.5 px-4 py-2.5">
                    <span className="num grid size-7 shrink-0 place-items-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
                      {line.quantity}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{line.productName}</p>
                      <p className="text-xs text-muted-foreground">
                        {line.sizeName}
                        {line.addonNames.length > 0 ? ` · + ${line.addonNames.join(" · ")}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="border-t p-2.5">
                <Button size="sm" variant="outline" className="w-full" onClick={() => setSelectedOrderId(o.id)}>
                  <Eye className="size-4" />
                  {t("View order", "عرض الطلب")}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <ApiOrderDetailSheet
        slug={slug}
        orderId={selectedOrderId}
        onOpenChange={(open) => !open && setSelectedOrderId(null)}
        canDecide={canDecide}
      />
    </>
  );
}

function DemoStaffKitchen() {
  const { t, L } = useI18n();
  const { data, branch, staff, session } = useStaffScope();
  const station: Station | "all" = session.stationFilter !== "all" ? (session.stationFilter as Station) : staff?.station ?? "all";
  const [online, setOnline] = useState(true);
  const [sound, setSound] = useState(true);
  const [frozen, setFrozen] = useState<Order[] | null>(null);
  const now = useNow();
  const live = data.orders.filter((o) => o.branchId === branch.id && (o.status === "accepted" || o.status === "preparing" || o.status === "ready")).filter((o) => station === "all" || o.items.some((i) => i.station === station)).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const orders = online ? live : frozen ?? live;
  const active = orders.filter((o) => o.items.some((i) => (station === "all" || i.station === station) && i.lineStatus !== "ready"));
  const done = orders.filter((o) => !active.includes(o)).slice(-6).reverse();
  const flash = useNewOrderAlert(live.filter((o) => o.status === "accepted").length, sound && online);

  const toggleConn = () => {
    if (online) { setFrozen(live); setOnline(false); toast.warning(t("Connection lost — reconnecting…", "انقطع الاتصال — جارٍ إعادة الاتصال…")); }
    else { setOnline(true); setFrozen(null); toast.success(t("Reconnected — tickets synced", "تمت إعادة الاتصال ومزامنة التذاكر")); }
  };
  const acceptedAt = (o: Order) => new Date(o.events.find((e) => e.status === "accepted")?.at ?? o.createdAt).getTime();

  return (
    <>
      <PageHeader title={t("Station tickets", "تذاكر المحطة")} description={`${L(branch.name)} · ${t("Tap an item to move it forward", "اضغط على الصنف لتحديث حالته")}`}
        actions={<>
          <div className="inline-flex rounded-xl bg-muted p-1">
            {(["all", "bar", "kitchen"] as const).map((s) => <button key={s} onClick={() => demo.patchSession({ stationFilter: s })} className={cn("press rounded-lg px-3 py-1.5 text-sm font-semibold", station === s ? "bg-card shadow-card" : "text-muted-foreground")}>{s === "all" ? t("All", "الكل") : s === "bar" ? t("Bar", "البار") : t("Kitchen", "المطبخ")}</button>)}
          </div>
          <Button variant="ghost" size="icon" onClick={() => setSound(!sound)} aria-label={sound ? t("Mute alerts", "كتم التنبيه") : t("Unmute alerts", "تشغيل التنبيه")}>{sound ? <Volume2 /> : <VolumeX />}</Button>
          <Button variant="outline" size="sm" onClick={toggleConn}>{online ? <><WifiOff />{t("Simulate disconnect", "محاكاة انقطاع")}</> : <><Wifi />{t("Reconnect", "إعادة الاتصال")}</>}</Button>
        </>} />
      {!online && <div role="status" className="row-in mb-4 flex items-center gap-3 rounded-2xl bg-danger-soft p-3 text-sm font-semibold text-destructive"><WifiOff className="size-5" />{t("Offline — showing last synced tickets. Updates are paused until reconnection.", "غير متصل — تُعرض آخر تذاكر متزامنة. التحديثات متوقفة حتى عودة الاتصال.")}</div>}
      {flash && <div role="status" className="row-in mb-4 flex items-center gap-3 rounded-2xl bg-warning-soft p-3 text-sm font-semibold text-warning"><BellRing className="icon-pop size-5" />{t("New ticket!", "تذكرة جديدة!")}</div>}
      {active.length === 0 ? <EmptyState icon={ChefHat} title={t("All caught up", "لا توجد تذاكر")} description={t("New tickets appear here when captains accept orders.", "تظهر التذاكر هنا عند قبول الطلبات.")} /> : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {active.map((o) => {
            const lines = o.items.filter((i) => station === "all" || i.station === station);
            const mins = Math.floor((now - acceptedAt(o)) / 60000);
            const target = Math.max(...lines.map((i) => i.prepMinutes));
            const late = mins > target;
            return (
              <li key={o.id} className={cn("row-in surface-card flex flex-col overflow-hidden", o.status === "accepted" && "ring-2 ring-warning/30")}>
                <div className={cn("flex items-center justify-between px-4 py-3", late ? "bg-danger-soft" : "bg-tint")}>
                  <div><p className="text-lg font-bold">{t("Table", "طاولة")} {data.tables.find((x) => x.id === o.tableId)?.label}</p><p className="num text-xs text-muted-foreground">#{o.number}{o.customerName && ` · ${o.customerName}`}</p></div>
                  <div className="text-end"><p className={cn("num text-lg font-bold", late && "text-destructive")}>{mins}′</p><p className="text-[11px] text-muted-foreground">{t("target", "المستهدف")} {target}′</p></div>
                </div>
                <ul className="flex-1 divide-y">
                  {lines.map((i) => (
                    <li key={i.id}>
                      <button disabled={!online} onClick={() => demo.setLineStatus(o.id, i.id, NEXT[i.lineStatus])} className={cn("press flex w-full items-start gap-3 px-4 py-3 text-start transition-colors disabled:opacity-60", i.lineStatus === "ready" && "bg-success-soft/60")}>
                        <span className="num grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">{i.qty}</span>
                        <div className="min-w-0 flex-1">
                          <p className={cn("font-semibold", i.lineStatus === "ready" && "line-through opacity-70")}>{L(i.name)}</p>
                          {(i.variant || i.addOns.length > 0) && <p className="text-xs text-muted-foreground">{[i.variant && L(i.variant), ...i.addOns.map((a) => L(a))].filter(Boolean).join(" · ")}</p>}
                          {i.note && <p className="text-xs font-semibold text-warning">“{i.note}”</p>}
                          {station === "all" && <p className="text-[11px] text-muted-foreground">{i.station === "bar" ? t("Bar", "البار") : t("Kitchen", "المطبخ")}</p>}
                        </div>
                        <StatusBadge status={i.lineStatus} />
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="flex gap-2 border-t p-3">
                  <Button size="sm" variant="outline" className="flex-1" disabled={!online || lines.every((i) => i.lineStatus !== "queued")} onClick={() => demo.setStationLines(o.id, station, "preparing")}><Play />{t("Start all", "بدء الكل")}</Button>
                  <Button size="sm" variant="success" className="flex-1" disabled={!online} onClick={() => { demo.setStationLines(o.id, station, "ready"); toast.success(t(`Table ${data.tables.find((x) => x.id === o.tableId)?.label} ready`, `طاولة ${data.tables.find((x) => x.id === o.tableId)?.label} جاهزة`)); }}><CheckCheck />{t("All ready", "الكل جاهز")}</Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {done.length > 0 && (
        <section className="mt-8"><h2 className="mb-3 font-bold">{t("Recently completed", "اكتملت مؤخرًا")}</h2>
          <ul className="flex flex-wrap gap-2">{done.map((o) => <li key={o.id} className="inline-flex items-center gap-2 rounded-full bg-success-soft px-3 py-1.5 text-sm"><span className="font-semibold">{t("Table", "طاولة")} {data.tables.find((x) => x.id === o.tableId)?.label}</span><span className="num text-xs text-muted-foreground">#{o.number}</span><StatusBadge status={o.status} /></li>)}</ul>
        </section>
      )}
    </>
  );
}
