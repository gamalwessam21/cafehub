import { useState } from "react";
import { Check, ConciergeBell, Wifi, X } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/shared/components/ui/sheet";
import { Button } from "@/shared/components/ui/button";
import { Textarea } from "@/shared/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/shared/components/ui/radio-group";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { useI18n } from "@/i18n";
import { useData } from "@/state/demo/hooks";
import { demo } from "@/state/demo/store";
import { DEMO } from "@/state/demo/config";
import { BillPanel } from "./BillPanel";

export function OrderDetailSheet({ orderId, onOpenChange, canOperate = true }: { orderId: string | null; onOpenChange: (o: boolean) => void; canOperate?: boolean }) {
  const { t, L, money, time, dir } = useI18n();
  const data = useData();
  const o = data.orders.find((x) => x.id === orderId);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState(DEMO.orderRejectionReasons[0].en);
  const [other, setOther] = useState("");
  return (
    <Sheet open={!!o} onOpenChange={onOpenChange}>
      <SheetContent side={dir === "rtl" ? "left" : "right"} className="flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-lg">
        {o && (
          <>
            <SheetHeader className="border-b bg-tint px-6 py-5 text-start">
              <div className="flex flex-wrap items-center gap-2"><StatusBadge status={o.status} /><StatusBadge status={o.source} /></div>
              <SheetTitle className="text-xl">{t("Order", "طلب")} #{o.number}</SheetTitle>
              <SheetDescription>
                {t("Table", "طاولة")} {data.tables.find((x) => x.id === o.tableId)?.label} · {L(data.branches.find((b) => b.id === o.branchId)?.name)} · {time(o.createdAt)}
                {o.customerName && <> · {t("for", "لـ")} <b>{o.customerName}</b></>}
              </SheetDescription>
            </SheetHeader>
            <div className="space-y-6 px-6 py-5">
              {canOperate && o.status === "pending" && (
                <div className="flex gap-2">
                  <Button variant="success" className="flex-1" onClick={() => { demo.acceptOrder(o.id); toast.success(t(`Order #${o.number} accepted`, `تم قبول الطلب #${o.number}`)); }}><Check />{t("Accept", "قبول")}</Button>
                  <Button variant="outline" className="flex-1 text-destructive hover:bg-danger-soft hover:text-destructive" onClick={() => setRejectOpen(true)}><X />{t("Reject", "رفض")}</Button>
                </div>
              )}
              {canOperate && o.status === "ready" && <Button className="w-full" onClick={() => { demo.markServed(o.id); toast.success(t("Marked as served", "تم التقديم")); }}><ConciergeBell />{t("Mark handed over / served", "تأكيد التسليم للعميل")}</Button>}
              {o.status === "rejected" && <p className="rounded-xl bg-danger-soft p-3 text-sm text-destructive">{t("Rejected", "مرفوض")}: {o.rejectionReason}</p>}
              <div>
                <p className="mb-2 font-bold">{t("Items", "الأصناف")}</p>
                <ul className="divide-y rounded-xl border">
                  {o.items.map((i) => (
                    <li key={i.id} className="flex items-start gap-3 p-3 text-sm">
                      <span className="num grid size-7 shrink-0 place-items-center rounded-lg bg-chip text-xs font-bold text-primary">{i.qty}</span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{L(i.name)}</p>
                        {(i.variant || i.addOns.length > 0) && <p className="text-xs text-muted-foreground">{[i.variant && L(i.variant), ...i.addOns.map((a) => L(a))].filter(Boolean).join(" · ")}</p>}
                        {i.note && <p className="text-xs italic text-warning">“{i.note}”</p>}
                        <p className="mt-1 text-[11px] text-muted-foreground">{i.station === "bar" ? t("Bar", "البار") : t("Kitchen", "المطبخ")} · ~{i.prepMinutes} {t("min", "د")}</p>
                      </div>
                      <div className="text-end"><p className="num font-semibold">{money(i.unitPrice * i.qty)}</p>{o.status !== "pending" && o.status !== "rejected" && <StatusBadge status={i.lineStatus} className="mt-1" />}</div>
                    </li>
                  ))}
                  {o.wifi.map((w) => (
                    <li key={w.id} className="flex items-center gap-3 p-3 text-sm"><span className="grid size-7 place-items-center rounded-lg bg-info-soft text-info"><Wifi className="size-3.5" /></span><p className="flex-1 font-semibold">WiFi · {L(w.name)}</p><p className="num font-semibold">{money(w.price)}</p></li>
                  ))}
                </ul>
                <p className="mt-2 text-[11px] text-muted-foreground">{t("Prices are snapshots taken when the order was submitted.", "الأسعار مثبتة لحظة إرسال الطلب.")}</p>
              </div>
              <BillPanel billId={o.billId} canRecord={canOperate} />
              <div>
                <p className="mb-2 font-bold">{t("Timeline", "المسار الزمني")}</p>
                <ol className="space-y-2 border-s-2 border-border ps-4">
                  {o.events.map((e, i) => (
                    <li key={i} className="relative text-sm"><span className="absolute -start-[23px] top-1.5 size-3 rounded-full border-2 border-card bg-secondary" /><span className="font-semibold">{e.status === "created" ? t("Submitted", "أُرسل") : <StatusBadge status={e.status} />}</span> <span className="text-xs text-muted-foreground">{time(e.at)} · {e.by === "guest" ? t("Guest", "الضيف") : e.by}</span></li>
                  ))}
                </ol>
              </div>
            </div>
            <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
              <DialogContent className="rounded-2xl">
                <DialogHeader className="text-start"><DialogTitle>{t(`Reject order #${o.number}?`, `رفض الطلب #${o.number}؟`)}</DialogTitle></DialogHeader>
                <RadioGroup value={reason} onValueChange={setReason} className="gap-2">
                  {[...DEMO.orderRejectionReasons.map((r) => r.en), "__other"].map((r) => <label key={r} className="flex items-center gap-3 rounded-xl border p-3 text-sm"><RadioGroupItem value={r} />{r === "__other" ? t("Other", "أخرى") : L(DEMO.orderRejectionReasons.find((x) => x.en === r))}</label>)}
                </RadioGroup>
                {reason === "__other" && <Textarea value={other} onChange={(e) => setOther(e.target.value)} placeholder={t("Reason shown to the guest", "السبب الذي يظهر للضيف")} />}
                <DialogFooter className="gap-2"><Button variant="outline" onClick={() => setRejectOpen(false)}>{t("Cancel", "إلغاء")}</Button><Button variant="destructive" onClick={() => { const r = reason === "__other" ? other.trim() : reason; if (!r) return; demo.rejectOrder(o.id, r); setRejectOpen(false); toast(t("Order rejected", "تم رفض الطلب")); }}>{t("Reject order", "رفض الطلب")}</Button></DialogFooter>
              </DialogContent>
            </Dialog>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
