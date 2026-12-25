import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Banknote, CheckCircle2, CreditCard, Eye, Printer, Receipt as ReceiptIcon, RotateCcw, Wallet } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Section } from "@/shared/components/layouts/PageHeader";
import { StatCard } from "@/shared/components/ui/StatCard";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { SearchInput } from "@/shared/components/ui/SearchInput";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { Field } from "@/shared/components/ui/Field";
import { Pager, usePaged } from "@/shared/components/ui/Pager";
import { ConfirmDialog } from "@/shared/components/ui/ConfirmDialog";
import { DemoTag } from "@/shared/components/brand/DemoTag";
import { ReceiptView } from "@/components/orders/Receipt";
import { RangeTabs } from "../components/RangeTabs";
import { useOwnerScope, useRange } from "../hooks/scope";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Textarea } from "@/shared/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Switch } from "@/shared/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { useI18n } from "@/i18n";
import { demo } from "@/state/demo/store";
import { paymentSplit } from "@/state/demo/selectors";
import { cn } from "@/shared/utils/cn";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { BranchFilter } from "../components/BranchFilter";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { hasTenantPermission, resolveOptionalBranchId, useSelectedBranchFilter } from "@/backend/tenant/branch-context";
import {
  useTenantBranchesQuery,
  useTenantMeQuery,
  useTenantPaymentsMultiBranchQuery,
  useTenantPaymentsQuery,
} from "@/backend/query/use-api-queries";
import { useConfirmPaymentMutation, useRejectPaymentMutation } from "@/backend/query/use-api-mutations";
import { ApiError, firstFieldError } from "@/backend/errors/api-error";

export function OwnerPaymentsPage() {
  const isApi = resolveDomainSource("owner") === "api";
  if (isApi) return <ApiOwnerPayments />;
  return <DemoOwnerPayments />;
}

function ApiOwnerPayments() {
  const { t, money, time, lang } = useI18n();
  const slug = getActiveTenantSlug();
  const [branchFilter] = useSelectedBranchFilter(slug);
  const meQ = useTenantMeQuery(slug, true);
  const canReadBranches = hasTenantPermission(meQ.data, "branches.read");
  const branchesQ = useTenantBranchesQuery(slug, !meQ.data?.branchId && canReadBranches);
  const branches = useMemo(() => branchesQ.data?.items ?? [], [branchesQ.data?.items]);
  const singleBranchId = useMemo(
    () => meQ.data?.branchId ?? resolveOptionalBranchId(branchFilter, branches) ?? null,
    [meQ.data?.branchId, branchFilter, branches],
  );
  const allBranchIds = useMemo(() => branches.map((b) => b.id).filter(Boolean), [branches]);
  const useMulti = !singleBranchId && allBranchIds.length > 0;

  const singleQ = useTenantPaymentsQuery(slug, singleBranchId, Boolean(singleBranchId));
  const multiQ = useTenantPaymentsMultiBranchQuery(slug, allBranchIds, useMulti);
  const confirmMut = useConfirmPaymentMutation(slug ?? "");
  const rejectMut = useRejectPaymentMutation(slug ?? "");

  const [rejectTarget, setRejectTarget] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectErr, setRejectErr] = useState<string | null>(null);

  const isLoading = branchesQ.isLoading || (singleBranchId ? singleQ.isLoading : useMulti ? multiQ.isLoading : false);
  const activeErr = branchesQ.error ?? (singleBranchId ? singleQ.error : multiQ.error);
  const errMsg = !slug
    ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
    : activeErr instanceof ApiError
      ? activeErr.toUserMessage(lang)
      : activeErr
        ? t("Failed to load payments.", "تعذر تحميل المدفوعات.")
        : null;

  const apiPayments = singleBranchId ? (singleQ.data?.items ?? []) : (multiQ.data?.items ?? []);
  const failedBranches = !singleBranchId ? (multiQ.data?.failedBranchIds ?? []) : [];
  const noBranchYet = !branchesQ.isLoading && !branchesQ.isError && !singleBranchId && allBranchIds.length === 0;
  const branchName = (id?: string) => (id ? (branches.find((b) => b.id === id)?.name ?? id) : undefined);

  return (
    <>
      <PageHeader
        title={t("Payments & receipts", "المدفوعات والإيصالات")}
        description={t("Live payments from CafeHub backend across your authorized branches.", "المدفوعات المباشرة من خادم CafeHub عبر فروعك المصرح بها.")}
        actions={!meQ.data?.branchId && canReadBranches ? <BranchFilter className="h-10 w-auto min-w-44 gap-2 rounded-xl" /> : undefined}
      />
      <ApiStatusBanner
        isLoading={isLoading}
        errorMessage={errMsg}
        onRetry={() => void (singleBranchId ? singleQ.refetch() : useMulti ? multiQ.refetch() : branchesQ.refetch())}
      />
      {failedBranches.length > 0 && (
        <div className="mb-4 rounded-xl border border-warning/40 bg-warning-soft px-4 py-3 text-xs text-warning">
          {t(
            `Could not load payments for ${failedBranches.length} branch(es): ${failedBranches.map((b) => branchName(b)).join(", ")}.`,
            `تعذر تحميل المدفوعات لـ ${failedBranches.length} فرع/فروع: ${failedBranches.map((b) => branchName(b)).join("، ")}.`,
          )}
        </div>
      )}
      {noBranchYet ? (
        <EmptyState
          icon={Wallet}
          title={t("No branch available", "لا يوجد فرع متاح")}
          description={t("Create or assign a branch first to view branch payments.", "أنشئ فرعًا أو اربط المستخدم بفرع لعرض المدفوعات.")}
        />
      ) : !isLoading && !activeErr && apiPayments.length === 0 ? (
        <EmptyState icon={Wallet} title={t("No payments recorded", "لا توجد مدفوعات مسجلة")} />
      ) : (
        <div className="surface-card divide-y">
          {apiPayments.map((p) => {
            const isPending = /pending|awaiting/i.test(String(p.status));
            const rowBranch = "branchId" in p ? (p as { branchId?: string }).branchId : singleBranchId ?? undefined;
            return (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                <div className="space-y-0.5">
                  <p className="font-semibold">
                    {p.method} · <span className="num">{money(Number(p.amount))}</span>
                    {p.claimedAmount != null && Number(p.claimedAmount) !== Number(p.amount) && (
                      <span className="ms-2 text-xs text-muted-foreground">
                        ({t("Claimed", "المُعلن")}: <span className="num">{money(Number(p.claimedAmount))}</span>)
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {!singleBranchId && rowBranch ? `${branchName(rowBranch)} · ` : ""}
                    {time(p.createdAt)}
                    {p.confirmedAt ? ` · ${t("Confirmed", "تأكدت")} ${time(p.confirmedAt)}` : ""}
                    {p.note ? ` · ${p.note}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={String(p.status).toLowerCase()} label={p.status} />
                  {slug && isPending && (
                    <>
                      <Button
                        size="sm"
                        disabled={confirmMut.isPending || rejectMut.isPending}
                        onClick={() =>
                          confirmMut.mutate(
                            { paymentId: p.id, body: { amount: Number(p.claimedAmount ?? p.amount) } },
                            {
                              onSuccess: () => toast.success(t("Payment confirmed", "تم تأكيد الدفع")),
                              onError: (e) => toast.error(e instanceof ApiError ? e.toUserMessage(lang) : t("Confirm failed", "فشل التأكيد")),
                            },
                          )
                        }
                      >
                        <CheckCircle2 className="size-4" />
                        {t("Confirm", "تأكيد")}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={confirmMut.isPending || rejectMut.isPending}
                        onClick={() => {
                          setRejectTarget(p.id);
                          setRejectReason("");
                          setRejectErr(null);
                        }}
                      >
                        {t("Reject", "رفض")}
                      </Button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={!!rejectTarget} onOpenChange={(o) => !o && setRejectTarget(null)}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader className="text-start">
            <DialogTitle>{t("Reject payment", "رفض الدفعة")}</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!rejectTarget) return;
              const reason = rejectReason.trim();
              if (!reason) {
                setRejectErr(t("Please enter a reason.", "يرجى إدخال سبب الرفض."));
                return;
              }
              setRejectErr(null);
              rejectMut.mutate(
                { paymentId: rejectTarget, body: { reason } },
                {
                  onSuccess: () => {
                    toast.success(t("Payment rejected", "تم رفض الدفع"));
                    setRejectTarget(null);
                  },
                  onError: (err) => {
                    setRejectErr(
                      firstFieldError(err, "reason") ??
                        (err instanceof ApiError ? err.toUserMessage(lang) : t("Reject failed", "فشل الرفض")),
                    );
                  },
                },
              );
            }}
          >
            <Field label={t("Reason", "السبب")} required error={rejectErr ?? undefined}>
              <Textarea value={rejectReason} onChange={(e) => { setRejectReason(e.target.value); setRejectErr(null); }} autoFocus />
            </Field>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setRejectTarget(null)}>{t("Cancel", "إلغاء")}</Button>
              <Button type="submit" variant="destructive" disabled={rejectMut.isPending}>{t("Confirm reject", "تأكيد الرفض")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function DemoOwnerPayments() {
  const { t, money, num } = useI18n();
  const { data, cafe, branchId } = useOwnerScope();
  const { key, setKey, range, custom, setCustom } = useRange("7d", "owner-payments-range");
  const split = useMemo(() => paymentSplit(data, cafe.id, range, branchId), [data, cafe.id, range, branchId]);
  return (
    <>
      <PageHeader
        title={t("Bills, payments & receipts", "الفواتير والمدفوعات والإيصالات")}
        description={t("Every payment record behind your bills, the receipts issued once a bill is fully paid, and paper print status per branch.", "كل سجل دفع خلف فواتيرك، والإيصالات الصادرة عند السداد الكامل، وحالة الطباعة لكل فرع.")}
        actions={<RangeTabs value={key} onChange={setKey} custom={custom} onCustom={setCustom} />}
      />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={Wallet} tone="dark" label={t("Confirmed collected", "المحصّل المؤكد")} value={split.collected} format={(n) => money(n)} hint={t("Sum of confirmed Cash and Online payment records on non-rejected orders.", "مجموع سجلات الدفع النقدي والأونلاين المؤكدة للطلبات غير المرفوضة.")} />
        <StatCard icon={Banknote} label={t("Cash confirmed", "نقدي مؤكد")} value={split.cash.amount} format={(n) => money(n)} sub={t(`${split.pendingCash.count} awaiting confirmation · ${money(split.pendingCash.amount)}`, `${split.pendingCash.count} بانتظار التأكيد · ${money(split.pendingCash.amount)}`)} delay={60} />
        <StatCard icon={CreditCard} label={t("Online confirmed", "أونلاين مؤكد")} value={split.online.amount} format={(n) => money(n)} sub={t(`${split.failedOnline.count} failed attempts`, `${split.failedOnline.count} محاولة فاشلة`)} delay={120} />
        <StatCard icon={ReceiptIcon} label={t("Open bills", "فواتير مفتوحة")} value={split.openBills} format={(n) => num(n)} sub={t(`${money(split.openAmount)} remaining`, `${money(split.openAmount)} متبقٍ`)} delay={180} />
      </div>
      <Tabs defaultValue="ledger" className="mt-6">
        <div className="-mx-1 mb-4 overflow-x-auto px-1">
          <TabsList className="rounded-xl">
            <TabsTrigger value="ledger"><Wallet className="size-4" />{t("Payment ledger", "سجل المدفوعات")}</TabsTrigger>
            <TabsTrigger value="receipts"><ReceiptIcon className="size-4" />{t("Receipts", "الإيصالات")}</TabsTrigger>
            <TabsTrigger value="print"><Printer className="size-4" />{t("Print status", "حالة الطباعة")}</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="ledger"><Ledger from={range.from} to={range.to} /></TabsContent>
        <TabsContent value="receipts"><Receipts from={range.from} to={range.to} /></TabsContent>
        <TabsContent value="print"><PrintStatus /></TabsContent>
      </Tabs>
    </>
  );
}

function useScopedOrders() {
  const { data, cafe, branchId } = useOwnerScope();
  return useMemo(() => {
    const m = new Map(data.orders.filter((o) => o.cafeId === cafe.id && (!branchId || o.branchId === branchId)).map((o) => [o.billId, o]));
    return m;
  }, [data.orders, cafe.id, branchId]);
}

function Ledger({ from, to }: { from: number; to: number }) {
  const { t, L, money, dateTime } = useI18n();
  const { data } = useOwnerScope();
  const byBill = useScopedOrders();
  const [q, setQ] = useState("");
  const [method, setMethod] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState<string | null>(null);
  const list = useMemo(() => data.payments
    .map((p) => ({ p, o: byBill.get(p.billId) }))
    .filter((r): r is { p: typeof r.p; o: NonNullable<typeof r.o> } => !!r.o)
    .filter(({ p }) => { const ms = new Date(p.createdAt).getTime(); return ms >= from && ms <= to; })
    .filter(({ p }) => (method === "all" || p.method === method) && (status === "all" || p.status === status))
    .filter(({ p, o }) => !q || `${p.reference} ${o.number}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.p.createdAt.localeCompare(a.p.createdAt)), [data.payments, byBill, from, to, method, status, q]);
  const { rows, pages, page: pg } = usePaged(list, page, 12);
  const target = data.payments.find((p) => p.id === confirm);
  return (
    <Section>
      <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:items-center">
        <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder={t("Reference or order #…", "المرجع أو رقم الطلب…")} className="lg:w-72" />
        <div className="grid grid-cols-2 gap-2 lg:flex">
          <Select value={method} onValueChange={(v) => { setMethod(v); setPage(1); }}><SelectTrigger className="lg:w-36"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">{t("Any method", "أي طريقة")}</SelectItem><SelectItem value="cash">{t("Cash", "نقدي")}</SelectItem><SelectItem value="online">{t("Online", "أونلاين")}</SelectItem></SelectContent></Select>
          <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}><SelectTrigger className="lg:w-40"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">{t("Any status", "أي حالة")}</SelectItem>{["confirmed", "pending", "failed"].map((s) => <SelectItem key={s} value={s}><PayStatus status={s} /></SelectItem>)}</SelectContent></Select>
        </div>
      </div>
      {rows.length === 0 ? <EmptyState icon={Wallet} title={t("No payment records match", "لا سجلات دفع مطابقة")} description={t("Change the filters or the date range.", "غيّر عوامل التصفية أو الفترة.")} /> : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border text-start text-xs text-muted-foreground">
                <th className="py-2 pe-3 text-start font-medium">{t("Reference", "المرجع")}</th>
                <th className="py-2 pe-3 text-start font-medium">{t("Order", "الطلب")}</th>
                <th className="py-2 pe-3 text-start font-medium">{t("Method", "الطريقة")}</th>
                <th className="py-2 pe-3 text-end font-medium">{t("Amount", "المبلغ")}</th>
                <th className="py-2 pe-3 text-start font-medium">{t("Status", "الحالة")}</th>
                <th className="py-2 pe-3 text-start font-medium">{t("Recorded", "التسجيل")}</th>
                <th className="py-2 text-end font-medium"><span className="sr-only">{t("Actions", "إجراءات")}</span></th>
              </tr></thead>
              <tbody>
                {rows.map(({ p, o }) => (
                  <tr key={p.id} className="border-b border-border/70 transition-colors last:border-0 hover:bg-muted/50">
                    <td className="num py-2.5 pe-3 font-mono text-xs" dir="ltr">{p.reference}</td>
                    <td className="py-2.5 pe-3"><Link to="/owner/orders" search={{ order: o.id }} className="font-semibold text-secondary hover:underline"><span className="num">#{o.number}</span></Link><span className="ms-1 text-xs text-muted-foreground">{L(data.branches.find((b) => b.id === o.branchId)?.name)}</span></td>
                    <td className="py-2.5 pe-3"><StatusBadge status={p.method} /></td>
                    <td className="num py-2.5 pe-3 text-end font-semibold">{money(p.amount)}</td>
                    <td className="py-2.5 pe-3"><PayStatus status={p.status} /></td>
                    <td className="py-2.5 pe-3 text-xs text-muted-foreground"><span className="num">{dateTime(p.createdAt)}</span>{p.confirmedBy && <span className="block truncate">{staffName(data, p.confirmedBy)}</span>}</td>
                    <td className="py-2.5 text-end">{p.status === "pending" && p.method === "cash" && <Button size="sm" variant="outline" onClick={() => setConfirm(p.id)}><CheckCircle2 />{t("Confirm", "تأكيد")}</Button>}{p.status === "pending" && p.method === "online" && <DemoTag label={t("Awaiting gateway", "بانتظار البوابة")} />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="space-y-2 md:hidden">
            {rows.map(({ p, o }) => (
              <li key={p.id} className="rounded-xl border border-border p-3">
                <div className="flex items-center justify-between gap-2"><span className="num font-bold">{money(p.amount)}</span><PayStatus status={p.status} /></div>
                <p className="mt-1 text-xs text-muted-foreground"><StatusBadge status={p.method} className="me-1" /><Link to="/owner/orders" search={{ order: o.id }} className="font-semibold text-secondary"><span className="num">#{o.number}</span></Link> · <span className="num" dir="ltr">{p.reference}</span></p>
                <p className="num mt-1 text-xs text-muted-foreground">{dateTime(p.createdAt)}</p>
                {p.status === "pending" && p.method === "cash" && <Button size="sm" variant="outline" className="mt-2 w-full" onClick={() => setConfirm(p.id)}><CheckCircle2 />{t("Confirm cash received", "تأكيد استلام النقدية")}</Button>}
              </li>
            ))}
          </ul>
          <Pager page={pg} pages={pages} total={list.length} onPage={setPage} />
        </>
      )}
      <ConfirmDialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}
        title={t("Confirm this cash payment?", "تأكيد هذه الدفعة النقدية؟")}
        description={target ? t(`Only confirm if ${money(target.amount)} was physically received. Confirmed cash counts as collected.`, `أكّد فقط إذا تم استلام ${money(target.amount)} فعليًا. النقدية المؤكدة تُحتسب محصّلة.`) : undefined}
        confirmLabel={t("Confirm received", "تأكيد الاستلام")}
        onConfirm={() => { if (!confirm) return; demo.confirmPayment(confirm); toast.success(t("Cash confirmed", "تم تأكيد النقدية")); setConfirm(null); }} />
    </Section>
  );
}

function Receipts({ from, to }: { from: number; to: number }) {
  const { t, L, money, dateTime } = useI18n();
  const { data } = useOwnerScope();
  const byBill = useScopedOrders();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [view, setView] = useState<string | null>(null);
  const list = useMemo(() => data.receipts
    .map((r) => ({ r, o: byBill.get(r.billId) }))
    .filter((x): x is { r: typeof x.r; o: NonNullable<typeof x.o> } => !!x.o)
    .filter(({ r }) => { const ms = new Date(r.issuedAt).getTime(); return ms >= from && ms <= to; })
    .filter(({ r, o }) => !q || `${r.number} ${o.number}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.r.issuedAt.localeCompare(a.r.issuedAt)), [data.receipts, byBill, from, to, q]);
  const { rows, pages, page: pg } = usePaged(list, page, 10);
  const lastJob = (rid: string) => data.printJobs.find((j) => j.refId === rid);
  return (
    <Section description={t("A receipt is issued exactly once, when a bill becomes fully paid.", "يصدر الإيصال مرة واحدة فقط عند سداد الفاتورة بالكامل.")}>
      <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder={t("Receipt or order #…", "رقم الإيصال أو الطلب…")} className="mb-4" />
      {rows.length === 0 ? <EmptyState icon={ReceiptIcon} title={t("No receipts in this period", "لا إيصالات في هذه الفترة")} /> : (
        <ul className="divide-y divide-border">
          {rows.map(({ r, o }) => {
            const job = lastJob(r.id);
            return (
              <li key={r.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-chip text-secondary"><ReceiptIcon className="size-4" /></span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold"><span className="num" dir="ltr">{r.number}</span> · {t("Order", "طلب")} <span className="num">#{o.number}</span></p>
                  <p className="truncate text-xs text-muted-foreground">{L(data.branches.find((b) => b.id === o.branchId)?.name)} · <span className="num">{money(o.total)}</span> · <span className="num">{dateTime(r.issuedAt)}</span></p>
                </div>
                {job ? <StatusBadge status={job.status} label={job.status === "printed" ? t("Printed", "طُبع") : undefined} /> : <StatusBadge status="queued" label={t("Digital only", "رقمي فقط")} />}
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => setView(r.billId)}><Eye />{t("View", "عرض")}</Button>
                  <Button variant="ghost" size="sm" onClick={() => { demo.reprint("receipt", r.id, o.branchId, `Receipt ${r.number} reprint`); toast(t("Reprint sent to the branch printer (demo)", "تم إرسال إعادة الطباعة لطابعة الفرع (تجريبي)")); }}><Printer />{t("Reprint", "إعادة طباعة")}</Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Pager page={pg} pages={pages} total={list.length} onPage={setPage} />
      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
          <DialogTitle className="sr-only">{t("Digital receipt", "الإيصال الرقمي")}</DialogTitle>
          {view && <ReceiptView billId={view} />}
        </DialogContent>
      </Dialog>
    </Section>
  );
}

function PrintStatus() {
  const { t, L, relative } = useI18n();
  const { data, branches, branchId } = useOwnerScope();
  const scoped = branches.filter((b) => !branchId || b.id === branchId);
  const jobs = data.printJobs.filter((j) => scoped.some((b) => b.id === j.branchId)).slice(0, 30);
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <Section title={t("Branch printers", "طابعات الفروع")} description={t("Local print connector per branch (simulated).", "موصل الطباعة المحلي لكل فرع (محاكاة).")} actions={<DemoTag />}>
        <ul className="space-y-2">
          {scoped.map((b) => (
            <li key={b.id} className="flex items-center gap-3 rounded-xl border border-border p-3">
              <Printer className={cn("size-4", b.printer.status === "online" ? "text-success" : "text-danger")} />
              <div className="min-w-0 flex-1"><p className="truncate font-semibold">{L(b.name)}</p><p className="text-xs text-muted-foreground">{b.printer.connector === "windows" ? "Windows" : "Android"} · {b.printer.status === "online" ? t("Online", "متصل") : t("Offline", "غير متصل")}</p></div>
              <Switch checked={b.printer.status === "online"} onCheckedChange={(v) => { demo.setPrinter(b.id, v ? "online" : "offline"); toast(v ? t("Printer back online", "الطابعة متصلة") : t("Printer set offline — new jobs will fail", "الطابعة غير متصلة — المهام الجديدة ستفشل")); }} aria-label={t(`Printer at ${L(b.name)} online`, `طابعة ${L(b.name)} متصلة`)} />
            </li>
          ))}
        </ul>
      </Section>
      <Section className="xl:col-span-2" title={t("Recent print jobs", "مهام الطباعة الأخيرة")} description={t("Paper receipts and kitchen tickets. Failed jobs can be retried.", "الإيصالات الورقية وتذاكر المطبخ. يمكن إعادة المهام الفاشلة.")}>
        {jobs.length === 0 ? <EmptyState icon={Printer} title={t("No print jobs yet", "لا مهام طباعة بعد")} /> : (
          <ul className="divide-y divide-border">
            {jobs.map((j) => (
              <li key={j.id} className="row-in flex items-center gap-3 py-2.5 text-sm">
                <Printer className="size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1"><p className="truncate font-medium">{j.kind === "receipt" ? t("Paper receipt", "إيصال ورقي") : t("Kitchen ticket", "تذكرة المطبخ")} · <span dir="ltr">{j.label}</span></p><p className="truncate text-xs text-muted-foreground">{L(data.branches.find((b) => b.id === j.branchId)?.name)} · {relative(j.at)}</p></div>
                <StatusBadge status={j.status} />
                {j.status === "failed" && <Button size="sm" variant="ghost" onClick={() => demo.retryPrint(j.id)}><RotateCcw />{t("Retry", "إعادة")}</Button>}
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}

function PayStatus({ status }: { status: string }) {
  const { t } = useI18n();
  return <StatusBadge status={status} label={status === "pending" ? t("Awaiting confirmation", "بانتظار التأكيد") : undefined} />;
}

function staffName(data: { staff: { id: string; name: string }[] }, by: string) {
  return data.staff.find((s) => s.id === by)?.name ?? by;
}
