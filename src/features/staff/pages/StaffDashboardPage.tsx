import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BellRing, Check, ConciergeBell, Eye, PlusCircle, Volume2, VolumeX, Wifi, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/layouts/PageHeader";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { SearchInput } from "@/shared/components/ui/SearchInput";
import { OrderDetailSheet } from "@/components/orders/OrderDetail";
import { ApiOrderDetailSheet } from "@/components/orders/ApiOrderDetailSheet";
import { useNewOrderAlert } from "../hooks/useNewOrderAlert";
import { Button } from "@/shared/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { useI18n } from "@/i18n";
import { demo } from "@/state/demo/store";
import { billSummary } from "@/state/demo/selectors";
import { startOfDay } from "@/state/demo/util";
import type { Order } from "@/state/demo/types";
import { cn } from "@/shared/utils/cn";
import { useStaffScope } from "../hooks/scope";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { hasTenantPermission, resolveRequiredBranchId, useSelectedBranchFilter } from "@/backend/tenant/branch-context";
import { useTenantBranchesQuery, useTenantMeQuery, useTenantOrdersQuery } from "@/backend/query/use-api-queries";
import { useAcceptOrderMutation } from "@/backend/query/use-api-mutations";
import { adaptApiOrderFeedItem } from "@/backend/adapters/domain-adapters";
import { ApiError } from "@/backend/errors/api-error";

const COLS = [
  { key: "pending", en: "New", ar: "جديدة" },
  { key: "progress", en: "In progress", ar: "قيد التنفيذ" },
  { key: "ready", en: "Ready to serve", ar: "جاهزة للتقديم" },
  { key: "served", en: "Served today", ar: "قُدّمت اليوم" },
] as const;

export function StaffDashboardPage() {
  const isApi = resolveDomainSource("staff") === "api";
  if (isApi) return <ApiStaffDashboard />;
  return <DemoStaffDashboard />;
}

function ApiStaffDashboard() {
  const { t, money, relative, lang } = useI18n();
  const slug = getActiveTenantSlug();
  const [branchFilter] = useSelectedBranchFilter(slug);
  const meQ = useTenantMeQuery(slug, true);
  const meBranchId = meQ.data?.branchId ?? null;
  const canReadBranches = hasTenantPermission(meQ.data, "branches.read");
  const canDecide = hasTenantPermission(meQ.data, "orders.accept") || hasTenantPermission(meQ.data, "orders.reject") || meQ.data?.userKind === "Owner";
  const canCreateOrder = hasTenantPermission(meQ.data, "orders.create") || hasTenantPermission(meQ.data, "orders.assisted") || meQ.data?.userKind === "Owner";
  const branchesQ = useTenantBranchesQuery(slug, !meBranchId && canReadBranches);
  const branches = useMemo(() => branchesQ.data?.items ?? [], [branchesQ.data?.items]);
  const apiBranchId = useMemo(
    () => meBranchId || resolveRequiredBranchId(branchFilter, branches),
    [meBranchId, branchFilter, branches],
  );
  const ordersQuery = useTenantOrdersQuery(slug, { BranchId: apiBranchId }, Boolean(apiBranchId));
  const acceptMut = useAcceptOrderMutation(slug ?? "");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const noBranchYet = !branchesQ.isLoading && !meQ.isLoading && !branchesQ.isError && !apiBranchId;
  const errMsg = !slug
    ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
    : branchesQ.error instanceof ApiError
      ? branchesQ.error.toUserMessage(lang)
      : ordersQuery.error instanceof ApiError
        ? ordersQuery.error.toUserMessage(lang)
        : ordersQuery.isError
          ? t("Failed to load orders.", "تعذر تحميل الطلبات.")
          : null;
  const allOrders = useMemo(() => (ordersQuery.data?.items ?? []).map(adaptApiOrderFeedItem), [ordersQuery.data?.items]);
  const statuses = useMemo(() => Array.from(new Set(allOrders.map((o) => o.status).filter(Boolean))), [allOrders]);
  const apiOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allOrders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (!q) return true;
      return `${o.number} ${o.tableNumber ?? ""} ${o.customerName} ${o.items.map((l) => l.productName).join(" ")}`.toLowerCase().includes(q);
    });
  }, [allOrders, search, statusFilter]);

  return (
    <>
      <PageHeader
        title={t("Live orders", "الطلبات المباشرة")}
        description={t("Tap any order to inspect items, status, and available actions.", "اضغط على أي طلب لعرض الأصناف والحالة والإجراءات المتاحة.")}
        actions={
          canCreateOrder ? (
            <Button asChild>
              <Link to="/staff/new-order">
                <PlusCircle />
                {t("Assisted order", "طلب لعميل")}
              </Link>
            </Button>
          ) : undefined
        }
      />
      <ApiStatusBanner
        isLoading={(!meBranchId && branchesQ.isLoading) || (Boolean(apiBranchId) && ordersQuery.isLoading)}
        errorMessage={errMsg}
        onRetry={() => void (apiBranchId ? ordersQuery.refetch() : branchesQ.refetch())}
      />
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={t("Search #, table, guest, or item…", "ابحث برقم أو طاولة أو ضيف أو صنف…")}
          className="sm:max-w-xs"
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="sm:w-44">
            <SelectValue placeholder={t("All statuses", "كل الحالات")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("All statuses", "كل الحالات")}</SelectItem>
            {statuses.map((st) => <SelectItem key={st} value={st}>{st}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      {noBranchYet ? (
        <div className="surface-card p-8 text-center text-sm text-muted-foreground">
          {t("No branch assigned yet.", "لا يوجد فرع مخصص بعد.")}
        </div>
      ) : !ordersQuery.isLoading && !ordersQuery.isError && apiOrders.length === 0 ? (
        <div className="surface-card p-8 text-center text-sm text-muted-foreground">
          {t("No orders found.", "لا توجد طلبات.")}
        </div>
      ) : (
        <div className="surface-card divide-y">
          {apiOrders.map((o) => (
            <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm transition-colors hover:bg-muted/40">
              <button
                type="button"
                className="min-w-0 flex-1 space-y-0.5 text-start"
                onClick={() => setSelectedOrderId(o.id)}
              >
                <p className="font-semibold">#{o.number} {o.tableNumber ? `· ${t("Table", "طاولة")} ${o.tableNumber}` : ""} · <span className="num">{money(o.totalAmount)}</span></p>
                <p className="text-xs text-muted-foreground">{o.customerName || o.serviceType} · {relative(o.submittedAt)}</p>
                {o.items.length > 0 && (
                  <p className="truncate text-xs text-muted-foreground">{o.items.map((line) => `${line.quantity}× ${line.productName}${line.sizeName ? ` (${line.sizeName})` : ""}`).join(" · ")}</p>
                )}
              </button>
              <div className="flex items-center gap-2">
                <StatusBadge status={o.status} />
                <Button size="sm" variant="outline" onClick={() => setSelectedOrderId(o.id)}>
                  <Eye className="size-4" />
                  {t("Details", "التفاصيل")}
                </Button>
                {slug && canDecide && /pending/i.test(o.status) && (
                  <>
                    <Button
                      size="sm"
                      disabled={acceptMut.isPending}
                      onClick={() =>
                        acceptMut.mutate(o.id, {
                          onSuccess: () => toast.success(t("Order accepted", "تم قبول الطلب")),
                          onError: (e) => toast.error(e instanceof ApiError ? e.toUserMessage(lang) : t("Accept failed", "فشل قبول الطلب")),
                        })
                      }
                    >
                      <Check />
                      {t("Accept", "قبول")}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setSelectedOrderId(o.id)}
                    >
                      <X />
                      {t("Reject", "رفض")}
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      <ApiOrderDetailSheet
        slug={slug}
        orderId={selectedOrderId}
        onOpenChange={(open) => !open && setSelectedOrderId(null)}
        showNewOrderLink
        canDecide={canDecide}
      />
    </>
  );
}

function DemoStaffDashboard() {
  const { t, L, money, relative } = useI18n();
  const { data, branch } = useStaffScope();
  const [open, setOpen] = useState<string | null>(null);
  const [sound, setSound] = useState(true);
  const [mobileCol, setMobileCol] = useState<(typeof COLS)[number]["key"]>("pending");
  const today = data.orders.filter((o) => o.branchId === branch.id && new Date(o.createdAt).getTime() >= startOfDay(Date.now()));
  const pending = today.filter((o) => o.status === "pending");
  const flash = useNewOrderAlert(pending.length, sound);
  const col = (k: string) => today.filter((o) => (k === "pending" ? o.status === "pending" : k === "progress" ? o.status === "accepted" || o.status === "preparing" : o.status === k)).sort((a, b) => (k === "served" ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt)));
  const cashWaiting = data.payments.filter((p) => p.status === "pending" && p.method === "cash" && today.some((o) => o.billId === p.billId));

  const Card = ({ o }: { o: Order }) => {
    const s = billSummary(data, o.billId)!;
    return (
      <li className="row-in">
        <div className={cn("surface-card p-3.5 transition-shadow", o.status === "pending" && "border-warning/60 ring-2 ring-warning/25")}>
          <button className="w-full text-start" onClick={() => setOpen(o.id)}>
            <div className="flex items-center justify-between gap-2"><p className="text-lg font-bold">{t("Table", "طاولة")} {data.tables.find((x) => x.id === o.tableId)?.label}</p><span className="num text-xs text-muted-foreground">#{o.number}</span></div>
            <p className="text-xs text-muted-foreground">{relative(o.createdAt)}{o.customerName && ` · ${o.customerName}`}</p>
            <ul className="mt-2 space-y-0.5 text-sm">{o.items.slice(0, 4).map((i) => <li key={i.id} className="flex justify-between gap-2"><span className="truncate">{i.qty}× {L(i.name)}</span>{o.status !== "pending" && <span className={cn("size-2 shrink-0 self-center rounded-full", i.lineStatus === "ready" ? "bg-success" : i.lineStatus === "preparing" ? "bg-secondary" : "bg-muted-foreground/40")} />}</li>)}{o.items.length > 4 && <li className="text-xs text-muted-foreground">+{o.items.length - 4}</li>}</ul>
            {o.wifi.length > 0 && <p className="mt-1 inline-flex items-center gap-1 text-xs text-info"><Wifi className="size-3" />{L(o.wifi[0].name)}</p>}
          </button>
          <div className="mt-3 flex items-center gap-2 border-t pt-3">
            <span className="num text-sm font-bold">{money(o.total)}</span>
            <span className={cn("text-[11px] font-semibold", s.fullyPaid ? "text-success" : "text-warning")}>{s.fullyPaid ? t("Paid", "مدفوع") : t("Unpaid", "غير مدفوع")}</span>
            <div className="ms-auto flex gap-1.5">
              {o.status === "pending" && <><Button size="sm" variant="ghost" onClick={() => setOpen(o.id)}>{t("Review", "مراجعة")}</Button><Button size="sm" variant="success" onClick={() => { demo.acceptOrder(o.id); toast.success(t(`#${o.number} accepted — ticket sent`, `تم قبول #${o.number} وإرسال التذكرة`)); }}><Check />{t("Accept", "قبول")}</Button></>}
              {o.status === "ready" && <Button size="sm" onClick={() => { demo.markServed(o.id); toast.success(t("Handed over", "تم التسليم")); }}><ConciergeBell />{t("Served", "تم")}</Button>}
            </div>
          </div>
        </div>
      </li>
    );
  };

  return (
    <>
      <PageHeader title={t("Live orders", "الطلبات المباشرة")} description={`${L(branch.name)} · ${t("today", "اليوم")}`}
        actions={<>
          <Button variant="ghost" size="icon" onClick={() => setSound(!sound)} aria-pressed={sound} aria-label={sound ? t("Mute alerts", "كتم التنبيه") : t("Unmute alerts", "تشغيل التنبيه")}>{sound ? <Volume2 /> : <VolumeX />}</Button>
          <Button asChild><Link to="/staff/new-order"><PlusCircle />{t("Assisted order", "طلب لعميل")}</Link></Button>
        </>} />
      {flash && <div role="status" className="row-in mb-4 flex items-center gap-3 rounded-2xl bg-warning-soft p-3 text-sm font-semibold text-warning"><BellRing className="icon-pop size-5" />{t("New order received!", "وصل طلب جديد!")}</div>}
      {cashWaiting.length > 0 && (
        <Link to="/staff/bills" className="row-in mb-4 flex items-center gap-3 rounded-2xl border border-info/30 bg-info-soft p-3 text-sm text-info">
          <BellRing className="size-5" /><span className="flex-1 font-semibold">{t(`${cashWaiting.length} guest(s) waiting to pay cash`, `${cashWaiting.length} ضيف ينتظر الدفع نقدًا`)}</span><span className="text-xs underline">{t("Go to bills", "الفواتير")}</span>
        </Link>
      )}
      <div className="mb-3 flex gap-1 overflow-x-auto rounded-xl bg-muted p-1 lg:hidden">
        {COLS.map((c) => <button key={c.key} onClick={() => setMobileCol(c.key)} className={cn("press flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold", mobileCol === c.key ? "bg-card shadow-card" : "text-muted-foreground")}>{t(c.en, c.ar)} <span className="num">({col(c.key).length})</span></button>)}
      </div>
      <div className="grid gap-4 lg:grid-cols-4">
        {COLS.map((c) => (
          <section key={c.key} className={cn("min-w-0", mobileCol !== c.key && "hidden lg:block")} aria-label={t(c.en, c.ar)}>
            <div className="mb-3 hidden items-center justify-between lg:flex"><h2 className="font-bold">{t(c.en, c.ar)}</h2><StatusBadge status={c.key === "progress" ? "preparing" : c.key} label={String(col(c.key).length)} /></div>
            <ul className="space-y-3">{col(c.key).slice(0, c.key === "served" ? 8 : 50).map((o) => <Card key={o.id} o={o} />)}</ul>
            {col(c.key).length === 0 && <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">{t("Nothing here", "لا يوجد")}</p>}
          </section>
        ))}
      </div>
      <OrderDetailSheet orderId={open} onOpenChange={(v) => !v && setOpen(null)} />
    </>
  );
}
