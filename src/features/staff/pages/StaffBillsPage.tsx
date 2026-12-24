import { useMemo, useState } from "react";
import { Receipt, Search, Wifi } from "lucide-react";
import { PageHeader, Section } from "@/shared/components/layouts/PageHeader";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { SearchInput } from "@/shared/components/ui/SearchInput";
import { BillPanel } from "@/components/orders/BillPanel";
import { useStaffScope } from "../hooks/scope";
import { Input } from "@/shared/components/ui/input";
import { useI18n } from "@/i18n";
import { billSummary } from "@/state/demo/selectors";
import { startOfDay } from "@/state/demo/util";
import { cn } from "@/shared/utils/cn";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { hasTenantPermission, resolveRequiredBranchId, useSelectedBranchFilter } from "@/backend/tenant/branch-context";
import { useTenantBillsQuery, useTenantBranchesQuery, useTenantMeQuery } from "@/backend/query/use-api-queries";
import { useRecordCashPaymentMutation } from "@/backend/query/use-api-mutations";
import { Button } from "@/shared/components/ui/button";
import { toast } from "sonner";
import { ApiError } from "@/backend/errors/api-error";

export function StaffBillsPage() {
  const { t, L, money, relative, lang } = useI18n();
  const { data, branch } = useStaffScope();
  const isApi = resolveDomainSource("staff") === "api";
  const slug = getActiveTenantSlug();
  const meQ = useTenantMeQuery(slug, isApi);
  const meBranchId = meQ.data?.branchId ?? null;
  const canReadBranches = hasTenantPermission(meQ.data, "branches.read");
  const canViewBills = hasTenantPermission(meQ.data, "bills.view");
  const branchesQ = useTenantBranchesQuery(slug, isApi && !meBranchId && canReadBranches);
  const [branchFilter] = useSelectedBranchFilter(slug);
  const apiBranchId = useMemo(
    () => meBranchId || resolveRequiredBranchId(branchFilter, branchesQ.data?.items ?? []),
    [meBranchId, branchFilter, branchesQ.data?.items],
  );
  const billsQuery = useTenantBillsQuery(slug, apiBranchId, isApi && canViewBills);
  const cashMut = useRecordCashPaymentMutation(slug ?? "");
  const [q, setQ] = useState("");
  const [show, setShow] = useState<"open" | "paid">("open");
  const [sel, setSel] = useState<string | null>(null);
  const [tok, setTok] = useState("");

  if (isApi) {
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
    return (
      <>
        <PageHeader title={t("Bills & payments", "الفواتير والمدفوعات")} description={t("Live bills from CafeHub backend.", "الفواتير المباشرة من خادم CafeHub.")} />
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
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                <div>
                  <p className="font-semibold">{b.tableNumber != null ? `${t("Table", "طاولة")} ${b.tableNumber}` : b.publicReference}</p>
                  <p className="text-xs text-muted-foreground">
                    {t("Total", "الإجمالي")}: <span className="num">{money(Number(b.totalAmount))}</span> · {t("Remaining", "المتبقي")}: <span className="num">{money(Number(b.remainingAmount))}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={b.status} />
                  {slug && Number(b.remainingAmount) > 0 && (
                    <Button
                      size="sm"
                      disabled={cashMut.isPending}
                      onClick={() =>
                        cashMut.mutate(
                          { billId: b.id, body: { amount: Number(b.remainingAmount), orderId: null } },
                          {
                            onSuccess: () => toast.success(t("Cash payment recorded", "تم تسجيل الدفع النقدي")),
                            onError: (err) => toast.error(err instanceof ApiError ? err.toUserMessage(lang) : t("Failed to record cash.", "تعذر تسجيل النقدية.")),
                          },
                        )
                      }
                    >
                      {t("Record cash", "تسجيل نقدي")}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </>
    );
  }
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
