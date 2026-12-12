import { useMemo, useState } from "react";
import { ClipboardList, Wifi } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { SearchInput } from "@/shared/components/ui/SearchInput";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { Pager, usePaged } from "@/shared/components/ui/Pager";
import { useI18n } from "@/i18n";
import { useData } from "@/state/demo/hooks";
import { billSummary } from "@/state/demo/selectors";
import { DAY, startOfDay } from "@/state/demo/util";
import type { Order } from "@/state/demo/types";
import { OrderDetailSheet } from "./OrderDetail";
import { cn } from "@/shared/utils/cn";

export function OrderFeed({ cafeId, branchId, canOperate = true, defaultDate = "today", showBranch = true, initialOpen }: { cafeId: string; branchId?: string; canOperate?: boolean; defaultDate?: "today" | "7d" | "all"; showBranch?: boolean; initialOpen?: string }) {
  const { t, L, money, relative } = useI18n();
  const data = useData();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [pay, setPay] = useState("all");
  const [source, setSource] = useState("all");
  const [when, setWhen] = useState(defaultDate);
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<string | null>(initialOpen ?? null);
  const list = useMemo(() => {
    const from = when === "today" ? startOfDay(Date.now()) : when === "7d" ? startOfDay(Date.now()) - 6 * DAY : 0;
    return data.orders
      .filter((o) => o.cafeId === cafeId && (!branchId || o.branchId === branchId) && new Date(o.createdAt).getTime() >= from)
      .filter((o) => status === "all" || (status === "active" ? ["pending", "accepted", "preparing", "ready"].includes(o.status) : o.status === status))
      .filter((o) => source === "all" || o.source === source)
      .map((o) => ({ o, s: billSummary(data, o.billId)! }))
      .filter(({ o, s }) => pay === "all" || (pay === "paid" ? s.fullyPaid : pay === "partial" ? !s.fullyPaid && s.paid > 0 : !s.fullyPaid && s.paid === 0 && o.status !== "rejected"))
      .filter(({ o }) => !q || `${o.number} ${data.tables.find((x) => x.id === o.tableId)?.label} ${o.customerName ?? ""}`.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => (a.o.status === "pending" ? -1 : 0) - (b.o.status === "pending" ? -1 : 0) || b.o.createdAt.localeCompare(a.o.createdAt));
  }, [data, cafeId, branchId, q, status, pay, source, when]);
  const { rows, pages, page: p } = usePaged(list, page, 12);
  const reset = () => setPage(1);

  return (
    <>
      <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center">
        <SearchInput value={q} onChange={(v) => { setQ(v); reset(); }} placeholder={t("Order #, table or name…", "رقم الطلب أو الطاولة أو الاسم…")} className="lg:w-64" />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex">
          <Select value={when} onValueChange={(v) => { setWhen(v as typeof when); reset(); }}><SelectTrigger className="lg:w-32"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="today">{t("Today", "اليوم")}</SelectItem><SelectItem value="7d">{t("7 days", "7 أيام")}</SelectItem><SelectItem value="all">{t("All time", "الكل")}</SelectItem></SelectContent></Select>
          <Select value={status} onValueChange={(v) => { setStatus(v); reset(); }}><SelectTrigger className="lg:w-40"><SelectValue /></SelectTrigger><SelectContent>
            <SelectItem value="all">{t("All states", "كل الحالات")}</SelectItem><SelectItem value="active">{t("Active", "نشطة")}</SelectItem>
            {["pending", "accepted", "preparing", "ready", "served", "rejected"].map((s) => <SelectItem key={s} value={s}><StatusBadge status={s} /></SelectItem>)}
          </SelectContent></Select>
          <Select value={pay} onValueChange={(v) => { setPay(v); reset(); }}><SelectTrigger className="lg:w-40"><SelectValue /></SelectTrigger><SelectContent>
            <SelectItem value="all">{t("Any payment", "أي دفع")}</SelectItem><SelectItem value="unpaid">{t("Unpaid", "غير مدفوع")}</SelectItem><SelectItem value="partial">{t("Partially paid", "مدفوع جزئيًا")}</SelectItem><SelectItem value="paid">{t("Fully paid", "مدفوع بالكامل")}</SelectItem>
          </SelectContent></Select>
          <Select value={source} onValueChange={(v) => { setSource(v); reset(); }}><SelectTrigger className="lg:w-36"><SelectValue /></SelectTrigger><SelectContent>
            <SelectItem value="all">{t("Any source", "أي مصدر")}</SelectItem><SelectItem value="qr">{t("Guest QR", "QR ضيف")}</SelectItem><SelectItem value="captain">{t("Captain", "كابتن")}</SelectItem>
          </SelectContent></Select>
        </div>
      </div>
      {rows.length === 0 ? (
        <EmptyState icon={ClipboardList} title={t("No orders match", "لا توجد طلبات مطابقة")} description={t("Adjust the filters or wait for new orders.", "عدّل عوامل التصفية أو انتظر طلبات جديدة.")} />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
          {rows.map(({ o, s }, i) => <OrderCard key={o.id} o={o} paid={s.fullyPaid} partial={!s.fullyPaid && s.paid > 0} remaining={s.remaining} onOpen={() => setOpen(o.id)} delay={i * 30} showBranch={showBranch} />)}
        </ul>
      )}
      <Pager page={p} pages={pages} total={list.length} onPage={setPage} />
      <OrderDetailSheet orderId={open} onOpenChange={(v) => !v && setOpen(null)} canOperate={canOperate} />
    </>
  );

  function OrderCard({ o, paid, partial, remaining, onOpen, delay, showBranch }: { o: Order; paid: boolean; partial: boolean; remaining: number; onOpen: () => void; delay: number; showBranch: boolean }) {
    return (
      <li className="row-in" style={{ animationDelay: `${delay}ms` }}>
        <button onClick={onOpen} className={cn("hover-lift surface-card w-full p-4 text-start", o.status === "pending" && "border-warning/60 ring-2 ring-warning/20")}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-bold">#{o.number} · {t("Table", "طاولة")} {data.tables.find((x) => x.id === o.tableId)?.label}</p>
              <p className="text-xs text-muted-foreground">{showBranch && <>{L(data.branches.find((b) => b.id === o.branchId)?.name)} · </>}{relative(o.createdAt)}{o.customerName && <> · {o.customerName}</>}</p>
            </div>
            <StatusBadge status={o.status} />
          </div>
          <p className="mt-3 line-clamp-1 text-sm text-muted-foreground">{o.items.map((i) => `${i.qty}× ${L(i.name)}`).join(", ")}</p>
          <div className="mt-3 flex items-center gap-2">
            <StatusBadge status={o.source} />
            {o.wifi.length > 0 && <span className="inline-flex items-center gap-1 rounded-md bg-info-soft px-1.5 py-0.5 text-[11px] font-semibold text-info"><Wifi className="size-3" />WiFi</span>}
            <span className="ms-auto text-end"><span className="num block font-bold">{money(o.total)}</span>{o.status !== "rejected" && <span className={cn("text-[11px] font-semibold", paid ? "text-success" : partial ? "text-info" : "text-warning")}>{paid ? t("Paid", "مدفوع") : t(`Due ${money(remaining)}`, `مستحق ${money(remaining)}`)}</span>}</span>
          </div>
        </button>
      </li>
    );
  }
}
