import { useMemo, useState } from "react";
import { Eye, Lock, Receipt, Search, Wifi } from "lucide-react";
import { PageHeader, Section } from "@/shared/components/layouts/PageHeader";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { SearchInput } from "@/shared/components/ui/SearchInput";
import { Field } from "@/shared/components/ui/Field";
import { BillPanel } from "@/components/orders/BillPanel";
import { useStaffScope } from "../hooks/scope";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet";
import { useI18n } from "@/i18n";
import { billSummary } from "@/state/demo/selectors";
import { startOfDay } from "@/state/demo/util";
import { cn } from "@/shared/utils/cn";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { hasTenantPermission, resolveRequiredBranchId, useSelectedBranchFilter } from "@/backend/tenant/branch-context";
import {
  useTenantBillDetailQuery,
  useTenantBillReceiptQuery,
  useTenantBillsQuery,
  useTenantBranchesQuery,
  useTenantMeQuery,
} from "@/backend/query/use-api-queries";
import { useCloseBillMutation, useRecordCashPaymentMutation } from "@/backend/query/use-api-mutations";
import { Button } from "@/shared/components/ui/button";
import { toast } from "sonner";
import { ApiError, firstFieldError } from "@/backend/errors/api-error";

export function StaffBillsPage() {
  const isApi = resolveDomainSource("staff") === "api";
  if (isApi) return <ApiStaffBills />;
  return <DemoStaffBills />;
}

function ApiStaffBills() {
  const { t, money, dateTime, lang } = useI18n();
  const slug = getActiveTenantSlug();
  const meQ = useTenantMeQuery(slug, true);
  const meBranchId = meQ.data?.branchId ?? null;
  const canReadBranches = hasTenantPermission(meQ.data, "branches.read");
  const canViewBills = hasTenantPermission(meQ.data, "bills.view");
  const branchesQ = useTenantBranchesQuery(slug, !meBranchId && canReadBranches);
  const [branchFilter] = useSelectedBranchFilter(slug);
  const apiBranchId = useMemo(
    () => meBranchId || resolveRequiredBranchId(branchFilter, branchesQ.data?.items ?? []),
    [meBranchId, branchFilter, branchesQ.data?.items],
  );
  const billsQuery = useTenantBillsQuery(slug, apiBranchId, canViewBills);
  const cashMut = useRecordCashPaymentMutation(slug ?? "");
  const closeMut = useCloseBillMutation(slug ?? "");

  const [selectedBillId, setSelectedBillId] = useState<string | null>(null);
  const [receiptBillId, setReceiptBillId] = useState<string | null>(null);
  const [cashTarget, setCashTarget] = useState<{ billId: string; remaining: number } | null>(null);
  const [cashAmount, setCashAmount] = useState("");
  const [cashErr, setCashErr] = useState<string | null>(null);
  const [closeTarget, setCloseTarget] = useState<string | null>(null);
  const [closeReason, setCloseReason] = useState("");
  const [closeErr, setCloseErr] = useState<string | null>(null);

  const detailQ = useTenantBillDetailQuery(slug, selectedBillId, Boolean(slug && selectedBillId));
  const receiptQ = useTenantBillReceiptQuery(slug, receiptBillId, Boolean(slug && receiptBillId));

  if (meQ.data && !canViewBills) {
    return (
      <>
        <PageHeader title={t("Bills & payments", "الفواتير والمدفوعات")} description={t("Live bills from CafeHub backend.", "الفواتير المباشرة من خادم CafeHub.")} />
        <EmptyState
          icon={Receipt}
          title={t("Access restricted", "الوصول مقيد")}
          description={t("Your role does not include permission to view bills.", "دورك الحالي لا يتضمن صلاحية عرض الفواتير.")}
        />
      </>
    );
  }

  const errMsg = !slug
    ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
    : branchesQ.error instanceof ApiError
      ? branchesQ.error.toUserMessage(lang)
      : billsQuery.error instanceof ApiError
        ? billsQuery.error.toUserMessage(lang)
        : billsQuery.isError
          ? t("Failed to load bills.", "تعذر تحميل الفواتير.")
          : null;
  const apiBills = billsQuery.data?.items ?? [];
  const noBranchYet = !branchesQ.isLoading && !meQ.isLoading && !branchesQ.isError && !apiBranchId;
  const bill = detailQ.data;
  const receipt = receiptQ.data;

  return (
    <>
      <PageHeader
        title={t("Bills & payments", "الفواتير والمدفوعات")}
        description={t("Inspect bills, orders per guest, record cash payments, close bills, and view receipts.", "اعرض الفواتير والطلبات لكل ضيف وسجّل النقدية وأغلق الفواتير واعرض الإيصالات.")}
      />
      <ApiStatusBanner
        isLoading={(!meBranchId && branchesQ.isLoading) || (Boolean(apiBranchId) && billsQuery.isLoading)}
        errorMessage={errMsg}
        onRetry={() => void (apiBranchId ? billsQuery.refetch() : branchesQ.refetch())}
      />
      {noBranchYet ? (
        <EmptyState
          icon={Receipt}
          title={t("No branch assigned", "لا يوجد فرع مخصص")}
          description={t("A branch must exist before loading bills.", "يجب توفر فرع قبل تحميل الفواتير.")}
        />
      ) : !billsQuery.isLoading && !billsQuery.isError && apiBills.length === 0 ? (
        <EmptyState icon={Receipt} title={t("No bills found", "لا توجد فواتير")} />
      ) : (
        <div className="surface-card divide-y">
          {apiBills.map((b) => (
            <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm transition-colors hover:bg-muted/40">
              <button
                type="button"
                className="min-w-0 flex-1 text-start"
                onClick={() => setSelectedBillId(b.id)}
              >
                <p className="font-semibold">{b.tableNumber != null ? `${t("Table", "طاولة")} ${b.tableNumber}` : b.publicReference}</p>
                <p className="text-xs text-muted-foreground">
                  {t("Total", "الإجمالي")}: <span className="num">{money(Number(b.totalAmount))}</span> · {t("Paid", "المدفوع")}: <span className="num">{money(Number(b.paidAmount))}</span> · {t("Remaining", "المتبقي")}: <span className="num font-semibold">{money(Number(b.remainingAmount))}</span>
                </p>
              </button>
              <div className="flex items-center gap-2">
                <StatusBadge status={b.status} />
                <Button size="sm" variant="outline" onClick={() => setSelectedBillId(b.id)}>
                  <Eye className="size-4" />
                  {t("Details", "التفاصيل")}
                </Button>
                {slug && Number(b.remainingAmount) > 0 && (
                  <Button
                    size="sm"
                    disabled={cashMut.isPending}
                    onClick={() => {
                      setCashTarget({ billId: b.id, remaining: Number(b.remainingAmount) });
                      setCashAmount(String(Number(b.remainingAmount)));
                      setCashErr(null);
                    }}
                  >
                    {t("Record cash", "تسجيل نقدي")}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bill Detail Sheet */}
      <Sheet open={Boolean(selectedBillId)} onOpenChange={(open) => !open && setSelectedBillId(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          <SheetHeader className="text-start">
            <SheetTitle className="flex flex-wrap items-center gap-2">
              {bill ? (
                <>
                  <span className="font-mono text-sm" dir="ltr">{bill.publicReference}</span>
                  <StatusBadge status={bill.status} />
                </>
              ) : t("Bill details", "تفاصيل الفاتورة")}
            </SheetTitle>
            <SheetDescription>
              {bill?.openedAt ? `${t("Opened", "فُتحت")} ${dateTime(bill.openedAt)}` : t("Live bill breakdown", "تفاصيل الفاتورة المباشرة")}
            </SheetDescription>
          </SheetHeader>
          <div className="mt-4 space-y-5">
            <ApiStatusBanner
              isLoading={detailQ.isLoading}
              errorMessage={detailQ.error instanceof ApiError ? detailQ.error.toUserMessage(lang) : null}
              onRetry={() => void detailQ.refetch()}
            />
            {bill && (
              <>
                <dl className="grid grid-cols-3 gap-2 rounded-2xl bg-tint p-4 text-center text-sm">
                  <div>
                    <dt className="text-xs text-muted-foreground">{t("Total", "الإجمالي")}</dt>
                    <dd className="num font-bold">{money(Number(bill.totalAmount))}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">{t("Paid", "المدفوع")}</dt>
                    <dd className="num font-bold text-success">{money(Number(bill.paidAmount))}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">{t("Remaining", "المتبقي")}</dt>
                    <dd className="num font-bold text-warning">{money(Number(bill.remainingAmount))}</dd>
                  </div>
                </dl>

                {bill.settlementType && (
                  <p className="text-xs text-muted-foreground">
                    {t("Settlement", "التسوية")}: <StatusBadge status={bill.settlementType.toLowerCase()} label={bill.settlementType} />
                  </p>
                )}

                <div className="space-y-3">
                  <h3 className="text-sm font-bold">{t("Orders by guest", "الطلبات حسب الضيف")}</h3>
                  {bill.groups.map((g, idx) => (
                    <div key={`${g.guestDisplayName}-${idx}`} className="rounded-2xl border p-3 text-sm">
                      <div className="mb-2 flex items-center justify-between font-semibold">
                        <span>{g.guestDisplayName}</span>
                        <span className="num">{money(Number(g.totalAmount))}</span>
                      </div>
                      <ul className="divide-y text-xs">
                        {g.orders.map((ord) => (
                          <li key={ord.id} className="flex items-center justify-between py-1.5">
                            <span>#{String(ord.orderNumber)} · {dateTime(ord.submittedAt)}</span>
                            <span className="num font-semibold">{money(Number(ord.totalAmount))}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                {bill.closeReason && (
                  <p className="rounded-xl bg-muted p-3 text-xs">
                    <strong>{t("Close reason", "سبب الإغلاق")}:</strong> {bill.closeReason}
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  {Number(bill.remainingAmount) > 0 && (
                    <Button
                      onClick={() => {
                        setCashTarget({ billId: bill.id, remaining: Number(bill.remainingAmount) });
                        setCashAmount(String(Number(bill.remainingAmount)));
                        setCashErr(null);
                      }}
                    >
                      {t("Record cash", "تسجيل نقدي")}
                    </Button>
                  )}
                  {bill.receiptId && (
                    <Button variant="outline" onClick={() => setReceiptBillId(bill.id)}>
                      <Receipt className="size-4" />
                      {t("View receipt", "عرض الإيصال")}
                    </Button>
                  )}
                  {!/closed/i.test(bill.status) && (
                    <Button
                      variant="outline"
                      className="text-destructive"
                      onClick={() => {
                        setCloseReason("");
                        setCloseErr(null);
                        setCloseTarget(bill.id);
                      }}
                    >
                      <Lock className="size-4" />
                      {t("Close bill", "إغلاق الفاتورة")}
                    </Button>
                  )}
                </div>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* Record Cash Dialog */}
      <Dialog open={Boolean(cashTarget)} onOpenChange={(open) => !open && setCashTarget(null)}>
        <DialogContent className="rounded-2xl sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{t("Record cash payment", "تسجيل دفعة نقدية")}</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!cashTarget) return;
              const amt = Number(cashAmount);
              if (!Number.isFinite(amt) || amt <= 0) {
                setCashErr(t("Enter an amount greater than zero.", "أدخل مبلغًا أكبر من صفر."));
                return;
              }
              setCashErr(null);
              cashMut.mutate(
                { billId: cashTarget.billId, body: { amount: amt, orderId: null } },
                {
                  onSuccess: () => {
                    toast.success(t("Cash payment recorded", "تم تسجيل الدفع النقدي"));
                    setCashTarget(null);
                    void detailQ.refetch();
                  },
                  onError: (err) => {
                    setCashErr(
                      firstFieldError(err, "amount", "Amount") ??
                        (err instanceof ApiError ? err.toUserMessage(lang) : t("Failed to record cash.", "تعذر تسجيل النقدية.")),
                    );
                  },
                },
              );
            }}
          >
            <Field label={t("Cash amount", "المبلغ النقدي")} required error={cashErr ?? undefined}>
              <Input type="number" step="any" min="0" dir="ltr" value={cashAmount} onChange={(e) => { setCashAmount(e.target.value); setCashErr(null); }} autoFocus />
            </Field>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setCashTarget(null)}>{t("Cancel", "إلغاء")}</Button>
              <Button type="submit" disabled={cashMut.isPending}>{t("Confirm cash", "تأكيد الاستلام")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Close Bill Dialog */}
      <Dialog open={Boolean(closeTarget)} onOpenChange={(open) => !open && setCloseTarget(null)}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("Close bill", "إغلاق الفاتورة")}</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!closeTarget) return;
              setCloseErr(null);
              closeMut.mutate(
                { billId: closeTarget, body: { reason: closeReason.trim() || null } },
                {
                  onSuccess: () => {
                    toast.success(t("Bill closed", "تم إغلاق الفاتورة"));
                    setCloseTarget(null);
                    void detailQ.refetch();
                  },
                  onError: (err) => {
                    setCloseErr(
                      firstFieldError(err, "reason", "Reason") ??
                        (err instanceof ApiError ? err.toUserMessage(lang) : t("Failed to close bill.", "تعذر إغلاق الفاتورة.")),
                    );
                  },
                },
              );
            }}
          >
            <Field label={t("Reason (optional)", "السبب (اختياري)")} error={closeErr ?? undefined}>
              <Textarea rows={3} value={closeReason} onChange={(e) => setCloseReason(e.target.value)} />
            </Field>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setCloseTarget(null)}>{t("Cancel", "إلغاء")}</Button>
              <Button type="submit" variant="destructive" disabled={closeMut.isPending}>{t("Close bill", "إغلاق الفاتورة")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Receipt Dialog */}
      <Dialog open={Boolean(receiptBillId)} onOpenChange={(open) => !open && setReceiptBillId(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("Digital receipt", "الإيصال الرقمي")}</DialogTitle>
          </DialogHeader>
          <ApiStatusBanner
            isLoading={receiptQ.isLoading}
            errorMessage={receiptQ.error instanceof ApiError ? receiptQ.error.toUserMessage(lang) : null}
            onRetry={() => void receiptQ.refetch()}
          />
          {receipt && (
            <div className="space-y-4 text-sm">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="font-mono font-bold" dir="ltr">{receipt.receiptNumber}</span>
                <span className="num text-xs text-muted-foreground">{dateTime(receipt.issuedAt)}</span>
              </div>
              {receipt.groups.map((g, idx) => (
                <div key={`${g.guestDisplayName}-${idx}`} className="space-y-1">
                  <p className="font-semibold">{g.guestDisplayName}</p>
                  {g.lines.map((l, i) => (
                    <div key={i} className="flex justify-between text-xs text-muted-foreground">
                      <span>{l.quantity}× {l.productName} ({l.sizeName})</span>
                      <span className="num">{money(Number(l.lineTotal))}</span>
                    </div>
                  ))}
                </div>
              ))}
              <div className="border-t pt-2 font-bold flex justify-between">
                <span>{t("Total paid", "الإجمالي المدفوع")}</span>
                <span className="num">{money(Number(receipt.paidAmount))}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function DemoStaffBills() {
  const { t, L, money, relative } = useI18n();
  const { data, branch } = useStaffScope();
  const [q, setQ] = useState("");
  const [show, setShow] = useState<"open" | "paid">("open");
  const [sel, setSel] = useState<string | null>(null);
  const [tok, setTok] = useState("");
  const rows = data.orders
    .filter((o) => o.branchId === branch.id && o.status !== "rejected" && new Date(o.createdAt).getTime() >= startOfDay(Date.now()))
    .map((o) => ({ o, s: billSummary(data, o.billId)! }))
    .filter(({ s }) => (show === "open" ? !s.fullyPaid : s.fullyPaid))
    .filter(({ o }) => !q || `${o.number} ${data.tables.find((x) => x.id === o.tableId)?.label} ${o.customerName ?? ""}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (b.s.pending > 0 ? 1 : 0) - (a.s.pending > 0 ? 1 : 0) || a.o.createdAt.localeCompare(b.o.createdAt));
  const selected = sel ? data.orders.find((o) => o.id === sel) : rows[0]?.o;
  const found = tok.trim().length >= 4 ? data.wifiTokens.find((w) => w.code.toLowerCase() === tok.trim().toLowerCase()) : undefined;
  const foundOrder = found && data.orders.find((o) => o.id === found.orderId);

  return (
    <>
      <PageHeader title={t("Bills & payments", "الفواتير والمدفوعات")} description={t("Record cash, confirm guest cash requests and settle split (Hybrid) bills.", "سجل النقدية وأكد طلبات الدفع النقدي وسوِّ الفواتير المختلطة.")} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        <section>
          <div className="mb-4 flex flex-col gap-2 sm:flex-row">
            <SearchInput value={q} onChange={setQ} placeholder={t("Table, order # or name…", "طاولة أو رقم أو اسم…")} className="sm:max-w-xs" />
            <div className="inline-flex rounded-xl bg-muted p-1">{(["open", "paid"] as const).map((k) => <button key={k} onClick={() => { setShow(k); setSel(null); }} className={cn("press rounded-lg px-4 py-1.5 text-sm font-semibold", show === k ? "bg-card shadow-card" : "text-muted-foreground")}>{k === "open" ? t("Open", "مفتوحة") : t("Paid", "مدفوعة")}</button>)}</div>
          </div>
          {rows.length === 0 ? <EmptyState icon={Receipt} title={show === "open" ? t("No open bills", "لا توجد فواتير مفتوحة") : t("No paid bills yet today", "لا توجد فواتير مدفوعة اليوم")} /> : (
            <ul className="space-y-2">
              {rows.map(({ o, s }) => (
                <li key={o.id}>
                  <button onClick={() => setSel(o.id)} className={cn("press surface-card flex w-full items-center gap-3 p-3.5 text-start", selected?.id === o.id && "ring-2 ring-secondary")}>
                    <span className="num grid size-11 shrink-0 place-items-center rounded-xl bg-chip font-bold text-primary">{data.tables.find((x) => x.id === o.tableId)?.label}</span>
                    <div className="min-w-0 flex-1"><p className="font-semibold">#{o.number}{o.customerName && ` · ${o.customerName}`}</p><p className="text-xs text-muted-foreground">{relative(o.createdAt)} · <StatusBadge status={o.status} className="ms-1" /></p></div>
                    <div className="text-end"><p className="num font-bold">{money(s.fullyPaid ? s.total : s.remaining)}</p>{s.pending > 0 ? <StatusBadge status="pay_pending" label={t("Cash requested", "طلب نقدي")} /> : s.mode ? <StatusBadge status={s.mode} /> : <StatusBadge status={s.paid > 0 ? "partial" : "unpaid"} />}</div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
        <div className="space-y-6">
          <Section title={selected ? t(`Bill · Table ${data.tables.find((x) => x.id === selected.tableId)?.label} · #${selected.number}`, `فاتورة · طاولة ${data.tables.find((x) => x.id === selected.tableId)?.label} · #${selected.number}`) : t("Bill", "الفاتورة")}>
            {selected ? (
              <>
                <ul className="mb-4 space-y-1 text-sm">{selected.items.map((i) => <li key={i.id} className="flex justify-between"><span>{i.qty}× {L(i.name)}</span><span className="num">{money(i.unitPrice * i.qty)}</span></li>)}{selected.wifi.map((w) => <li key={w.id} className="flex justify-between"><span>WiFi · {L(w.name)}</span><span className="num">{money(w.price)}</span></li>)}</ul>
                <BillPanel key={selected.billId} billId={selected.billId} />
              </>
            ) : <p className="text-sm text-muted-foreground">{t("Select a bill.", "اختر فاتورة.")}</p>}
          </Section>
          <Section title={t("WiFi token lookup", "البحث عن كود واي فاي")}>
            <div className="relative"><Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input dir="ltr" className="ps-9 font-mono uppercase" value={tok} onChange={(e) => setTok(e.target.value)} placeholder="ABCD1234" /></div>
            {tok.trim().length >= 4 && (found ? (
              <div className="row-in mt-3 flex items-center gap-3 rounded-xl bg-tint p-3 text-sm"><Wifi className="size-5 text-secondary" /><div className="flex-1"><p className="font-semibold">{t("Table", "طاولة")} {data.tables.find((x) => x.id === foundOrder?.tableId)?.label} · #{foundOrder?.number}</p><p className="text-xs text-muted-foreground">{Math.round(found.minutes / 60)} {t("h", "ساعة")} · {relative(found.issuedAt)}</p></div><StatusBadge status={found.status} /></div>
            ) : <p className="mt-3 text-sm text-muted-foreground">{t("No token matches this code.", "لا يوجد كود مطابق.")}</p>)}
          </Section>
        </div>
      </div>
    </>
  );
}
