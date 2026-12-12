import { useState } from "react";
import { Banknote, CheckCircle2, CreditCard, Printer, ReceiptText, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { useI18n } from "@/i18n";
import { useData } from "@/state/demo/hooks";
import { demo } from "@/state/demo/store";
import { billSummary } from "@/state/demo/selectors";
import { ReceiptView } from "./Receipt";
import { cn } from "@/shared/utils/cn";

/** Bill settlement used by owner and captain. Order state and payment state stay separate. */
export function BillPanel({ billId, canRecord = true }: { billId: string; canRecord?: boolean }) {
  const { t, money, relative } = useI18n();
  const data = useData();
  const s = billSummary(data, billId);
  const [method, setMethod] = useState<"cash" | "online">("cash");
  const [amount, setAmount] = useState("");
  const [err, setErr] = useState("");
  const [receiptOpen, setReceiptOpen] = useState(false);
  if (!s) return null;
  const order = data.orders.find((o) => o.billId === billId)!;
  const jobs = data.printJobs.filter((j) => j.refId === s.bill.receiptId || j.refId === order.id);
  const rejected = order.status === "rejected";
  const state = rejected ? "rejected" : s.fullyPaid ? "fully_paid" : s.paid > 0 ? "partial" : "unpaid";

  const record = () => {
    const n = Number(amount || s.remaining - s.pending);
    if (!n || n <= 0) { setErr(t("Enter an amount greater than zero.", "أدخل مبلغًا أكبر من صفر.")); return; }
    if (n > s.remaining + 0.001) { setErr(t(`Amount exceeds the remaining ${money(s.remaining)}.`, `المبلغ يتجاوز المتبقي ${money(s.remaining)}.`)); return; }
    const r = demo.staffRecordPayment(billId, method, n);
    if (r.ok) {
      setAmount(""); setErr("");
      toast.success(method === "cash" ? t(`Cash ${money(r.amount)} received and confirmed`, `تم استلام وتأكيد ${money(r.amount)} نقدًا`) : t("Online payment sent to gateway (demo)…", "تم إرسال الدفع الأونلاين (تجريبي)…"));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><p className="font-bold">{t("Bill", "الفاتورة")}</p><div className="flex gap-1.5"><StatusBadge status={state} />{s.mode && <StatusBadge status={s.mode} />}</div></div>
      <dl className="grid grid-cols-3 gap-2 text-center">
        {[[t("Total", "الإجمالي"), s.total], [t("Paid", "المدفوع"), s.paid], [t("Remaining", "المتبقي"), s.remaining]].map(([l, v], i) => (
          <div key={i} className={cn("rounded-xl p-3", i === 2 && (v as number) > 0 ? "bg-warning-soft" : "bg-muted")}><dt className="text-[11px] text-muted-foreground">{l}</dt><dd className="num mt-0.5 font-bold">{money(v as number)}</dd></div>
        ))}
      </dl>
      {s.payments.length > 0 && (
        <ul className="space-y-2">
          {s.payments.map((p) => (
            <li key={p.id} className="row-in flex flex-wrap items-center gap-2 rounded-xl border p-3 text-sm">
              {p.method === "cash" ? <Banknote className="size-4 text-secondary" /> : <CreditCard className="size-4 text-info" />}
              <span className="font-semibold">{p.method === "cash" ? t("Cash", "نقدي") : t("Online", "أونلاين")}</span>
              <span className="num">{money(p.amount)}</span>
              <span className="text-xs text-muted-foreground">{p.initiatedBy === "guest" ? t("by guest", "من الضيف") : t("by staff", "من الموظف")} · {relative(p.createdAt)}</span>
              <span className="ms-auto"><StatusBadge status={p.status === "pending" ? "pay_pending" : p.status} /></span>
              {canRecord && p.status === "pending" && p.method === "cash" && (
                <Button size="sm" variant="success" className="w-full sm:w-auto" onClick={() => { demo.confirmPayment(p.id); toast.success(t("Cash receipt confirmed", "تم تأكيد استلام النقدية")); }}><CheckCircle2 />{t("Confirm cash received", "تأكيد استلام النقدية")}</Button>
              )}
              {p.status === "confirmed" && p.confirmedBy && <p className="w-full text-[11px] text-muted-foreground">{t("Confirmed by", "أكده")} {p.confirmedBy}</p>}
            </li>
          ))}
        </ul>
      )}
      {canRecord && !rejected && s.remaining > 0 && (
        <div className="rounded-xl bg-tint p-3">
          <p className="mb-2 text-xs font-semibold text-muted-foreground">{t("Record a payment", "تسجيل دفعة")}</p>
          <div className="flex flex-wrap gap-2">
            <div className="inline-flex rounded-lg border bg-card p-0.5">
              {(["cash", "online"] as const).map((m) => <button key={m} onClick={() => setMethod(m)} className={cn("press rounded-md px-3 py-1.5 text-xs font-semibold", method === m ? "bg-primary text-primary-foreground" : "")}>{m === "cash" ? t("Cash", "نقدي") : t("Online", "أونلاين")}</button>)}
            </div>
            <Input type="number" inputMode="decimal" min={0} placeholder={String(s.remaining - s.pending)} value={amount} onChange={(e) => { setAmount(e.target.value); setErr(""); }} className="h-9 w-28 flex-1" aria-label={t("Amount", "المبلغ")} />
            <Button size="sm" className="h-9" onClick={record}>{t("Record", "تسجيل")}</Button>
          </div>
          {err && <p className="row-in mt-1.5 text-xs text-destructive">{err}</p>}
          <p className="mt-2 text-[11px] text-muted-foreground">{t("Use multiple methods to settle as Hybrid. Online confirmation is simulated.", "استخدم أكثر من طريقة للتسوية المختلطة. تأكيد الأونلاين تجريبي.")}</p>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" disabled={!s.fullyPaid} onClick={() => setReceiptOpen(true)}><ReceiptText />{s.fullyPaid ? t("View receipt", "عرض الإيصال") : t("Receipt after full payment", "الإيصال بعد السداد الكامل")}</Button>
        {s.fullyPaid && s.bill.receiptId && <Button variant="ghost" size="sm" onClick={() => { demo.reprint("receipt", s.bill.receiptId!, order.branchId, `Receipt reprint`); toast(t("Reprint sent to local printer (demo)", "تم إرسال إعادة الطباعة (تجريبي)")); }}><Printer />{t("Reprint", "إعادة طباعة")}</Button>}
      </div>
      {jobs.length > 0 && (
        <ul className="space-y-1.5 text-xs">
          {jobs.slice(0, 4).map((j) => (
            <li key={j.id} className="flex items-center gap-2"><Printer className="size-3.5 text-muted-foreground" /><span className="flex-1">{j.kind === "receipt" ? t("Paper receipt", "إيصال ورقي") : t("Kitchen ticket", "تذكرة المطبخ")}</span><StatusBadge status={j.status === "queued" ? "queued" : j.status} />{j.status === "failed" && <button onClick={() => demo.retryPrint(j.id)} className="inline-flex items-center gap-1 font-semibold text-secondary"><RotateCcw className="size-3" />{t("Retry", "إعادة")}</button>}</li>
          ))}
          <li><DemoTag label={t("Local print connector simulated", "موصل الطباعة المحلي تجريبي")} /></li>
        </ul>
      )}
      <Dialog open={receiptOpen} onOpenChange={setReceiptOpen}>
        <DialogContent className="max-h-[92vh] overflow-y-auto rounded-2xl sm:max-w-md">
          <DialogHeader className="text-start"><DialogTitle>{t("Digital receipt", "الإيصال الرقمي")}</DialogTitle></DialogHeader>
          <ReceiptView billId={billId} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
