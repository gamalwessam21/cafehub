import { Wifi } from "lucide-react";
import { CupMark } from "@/shared/components/brand/Logo";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { useI18n } from "@/i18n";
import { useData } from "@/state/demo/hooks";
import { billSummary } from "@/state/demo/selectors";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";

export function ReceiptView({ billId }: { billId: string }) {
  const { t, L, money, dateTime } = useI18n();
  const data = useData();
  const s = billSummary(data, billId);
  if (!s) return null;
  const order = data.orders.find((o) => o.billId === billId)!;
  const receipt = data.receipts.find((r) => r.id === s.bill.receiptId);
  const cafe = data.cafes.find((c) => c.id === order.cafeId)!;
  const branch = data.branches.find((b) => b.id === order.branchId);
  const table = data.tables.find((x) => x.id === order.tableId);
  const tokens = data.wifiTokens.filter((w) => w.billId === billId);
  return (
    <div className="mx-auto w-full max-w-sm rounded-2xl border border-dashed border-border bg-card p-5 font-mono text-[13px] text-ink shadow-card">
      <div className="text-center">
        <CupMark className="mx-auto size-8 text-secondary" />
        <p className="mt-1 font-sans text-base font-bold">{L(cafe.name)}</p>
        <p className="font-sans text-xs text-muted-foreground">{L(branch?.name)} · {L(branch?.address)}</p>
        <div className="mt-2 flex justify-center"><DemoTag label={t("Demo receipt — not a tax invoice", "إيصال تجريبي — ليس فاتورة ضريبية")} /></div>
      </div>
      <div className="my-3 border-t border-dashed" />
      <div className="flex justify-between"><span>{t("Receipt", "إيصال")}</span><span dir="ltr">{receipt?.number ?? "—"}</span></div>
      <div className="flex justify-between"><span>{t("Order", "طلب")}</span><span dir="ltr">#{order.number}</span></div>
      <div className="flex justify-between"><span>{t("Table", "طاولة")}</span><span>{table?.label}</span></div>
      <div className="flex justify-between"><span>{t("Date", "التاريخ")}</span><span>{dateTime(receipt?.issuedAt ?? order.createdAt)}</span></div>
      {order.customerName && <div className="flex justify-between"><span>{t("Guest", "الضيف")}</span><span>{order.customerName}</span></div>}
      <div className="my-3 border-t border-dashed" />
      {order.items.map((i) => (
        <div key={i.id} className="mb-1.5">
          <div className="flex justify-between gap-2"><span>{i.qty}× {L(i.name)}</span><span className="num">{money(i.unitPrice * i.qty)}</span></div>
          {(i.variant || i.addOns.length > 0) && <p className="ps-4 text-[11px] text-muted-foreground">{[i.variant && L(i.variant), ...i.addOns.map((a) => L(a))].filter(Boolean).join(" · ")}</p>}
        </div>
      ))}
      {order.wifi.map((w) => <div key={w.id} className="flex justify-between gap-2"><span>WiFi · {L(w.name)}</span><span className="num">{money(w.price)}</span></div>)}
      <div className="my-3 border-t border-dashed" />
      <div className="flex justify-between font-bold"><span>{t("Total", "الإجمالي")}</span><span className="num">{money(s.total)}</span></div>
      {s.payments.filter((p) => p.status === "confirmed").map((p) => (
        <div key={p.id} className="flex justify-between text-muted-foreground"><span>{p.method === "cash" ? t("Cash", "نقدي") : t("Online", "أونلاين")} <span dir="ltr">{p.reference}</span></span><span className="num">{money(p.amount)}</span></div>
      ))}
      <div className="mt-1 flex justify-between"><span>{t("Settlement", "التسوية")}</span>{s.mode ? <StatusBadge status={s.mode} /> : "—"}</div>
      <div className="flex justify-between"><span>{t("Remaining", "المتبقي")}</span><span className="num">{money(s.remaining)}</span></div>
      {tokens.length > 0 && (
        <>
          <div className="my-3 border-t border-dashed" />
          {tokens.map((tk) => (
            <div key={tk.id} className="rounded-xl bg-tint p-3 text-center font-sans">
              <p className="flex items-center justify-center gap-1.5 text-xs font-semibold text-muted-foreground"><Wifi className="size-3.5" />{t(`WiFi access · ${Math.round(tk.minutes / 60)}h`, `دخول الواي فاي · ${Math.round(tk.minutes / 60)} ساعة`)}</p>
              <p className="mt-1 font-mono text-xl font-bold tracking-[0.25em] text-primary" dir="ltr">{tk.code}</p>
              <p className="text-[11px] text-muted-foreground">{t("One unique token for this purchase (demo).", "كود فريد واحد لهذه الباقة (تجريبي).")}</p>
            </div>
          ))}
        </>
      )}
      <p className="mt-4 text-center font-sans text-xs text-muted-foreground">{L(cafe.receiptFooter)}</p>
    </div>
  );
}
