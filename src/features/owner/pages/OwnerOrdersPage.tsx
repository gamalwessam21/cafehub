import { useMemo, useState } from "react";
import { Check, Eye, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/layouts/PageHeader";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { SearchInput } from "@/shared/components/ui/SearchInput";
import { Field } from "@/shared/components/ui/Field";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Textarea } from "@/shared/components/ui/textarea";
import { OrderFeed } from "@/components/orders/OrderFeed";
import { ApiOrderDetailSheet } from "@/components/orders/ApiOrderDetailSheet";
import { BranchFilter } from "../components/BranchFilter";
import { useOwnerScope } from "../hooks/scope";
import { useI18n } from "@/i18n";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { hasTenantPermission, resolveOptionalBranchId, useSelectedBranchFilter } from "@/backend/tenant/branch-context";
import { useTenantBranchesQuery, useTenantMeQuery, useTenantOrdersMultiBranchQuery, useTenantOrdersQuery } from "@/backend/query/use-api-queries";
import { useAcceptOrderMutation, useRejectOrderMutation } from "@/backend/query/use-api-mutations";
import { adaptApiOrderFeedItem } from "@/backend/adapters/domain-adapters";
import { ApiError, firstFieldError } from "@/backend/errors/api-error";

export function OwnerOrdersPage({ order }: { order?: string }) {
  const isApi = resolveDomainSource("owner") === "api";
  if (isApi) return <ApiOwnerOrders initialOrderId={order} />;
  return <DemoOwnerOrders order={order} />;
}

function DemoOwnerOrders({ order }: { order?: string }) {
  const { t } = useI18n();
  const { cafe, branchId, data } = useOwnerScope();
  const target = order ? data.orders.find((o) => o.id === order) : undefined;
  return (
    <>
      <PageHeader title={t("Orders & billing", "الطلبات والفواتير")} description={t("Guest QR and captain-assisted orders share one feed. Order state and payment state are tracked separately.", "طلبات الضيوف وطلبات الكابتن في شاشة واحدة. حالة الطلب وحالة الدفع منفصلتان.")} />
      <OrderFeed key={order ?? "feed"} cafeId={cafe.id} branchId={branchId} initialOpen={target?.id} defaultDate={target && Date.now() - new Date(target.createdAt).getTime() > 86_400_000 ? "all" : "today"} />
    </>
  );
}

function ApiOwnerOrders({ initialOrderId }: { initialOrderId?: string }) {
  const { t, lang, money, relative } = useI18n();
  const slug = getActiveTenantSlug();
  const [branchFilter] = useSelectedBranchFilter(slug);
  const meQ = useTenantMeQuery(slug, true);
  const canReadBranches = hasTenantPermission(meQ.data, "branches.read");
  const canDecide = hasTenantPermission(meQ.data, "orders.accept") || hasTenantPermission(meQ.data, "orders.reject") || meQ.data?.userKind === "Owner";
  const branchesQ = useTenantBranchesQuery(slug, canReadBranches);
  const branches = useMemo(() => branchesQ.data?.items ?? [], [branchesQ.data?.items]);
  const apiBranchId = useMemo(
    () => meQ.data?.branchId ?? resolveOptionalBranchId(branchFilter, branches),
    [meQ.data?.branchId, branchFilter, branches],
  );
  const allBranchIds = useMemo(() => branches.map((b) => b.id).filter(Boolean), [branches]);
  const isMulti = !apiBranchId;
  const singleQ = useTenantOrdersQuery(slug, { BranchId: apiBranchId ?? undefined }, Boolean(apiBranchId));
  const multiQ = useTenantOrdersMultiBranchQuery(slug, allBranchIds, undefined, isMulti && canReadBranches && allBranchIds.length > 0);
  const acceptMut = useAcceptOrderMutation(slug ?? "");
  const rejectMut = useRejectOrderMutation(slug ?? "");

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(initialOrderId ?? null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectErr, setRejectErr] = useState<string | null>(null);

  const activeQuery = isMulti ? multiQ : singleQ;
  const rawItems = useMemo(
    () => (isMulti ? (multiQ.data?.items ?? []) : (singleQ.data?.items ?? [])),
    [isMulti, multiQ.data?.items, singleQ.data?.items],
  );
  const allItems = useMemo(() => rawItems.map(adaptApiOrderFeedItem), [rawItems]);
  const statuses = useMemo(
    () => Array.from(new Set(allItems.map((o) => o.status).filter(Boolean))),
    [allItems],
  );
  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allItems.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (!q) return true;
      const lineText = o.items.map((l) => l.productName).join(" ");
      return `${o.number} ${o.tableNumber ?? ""} ${o.customerName} ${lineText}`.toLowerCase().includes(q);
    });
  }, [allItems, search, statusFilter]);

  const failedBranches = isMulti ? (multiQ.data?.failedBranchIds ?? []) : [];
  const noBranchYet = !branchesQ.isLoading && !branchesQ.isError && !apiBranchId && branches.length === 0;
  const errMsg = !slug
    ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
    : branchesQ.error instanceof ApiError
      ? branchesQ.error.toUserMessage(lang)
      : activeQuery.error instanceof ApiError
        ? activeQuery.error.toUserMessage(lang)
        : activeQuery.isError
          ? t("Failed to load orders.", "تعذر تحميل الطلبات.")
          : null;

  return (
    <>
      <PageHeader
        title={t("Orders & billing", "الطلبات والفواتير")}
        description={t("Click any order to view full details, line items, and available actions.", "اضغط على أي طلب لعرض التفاصيل الكاملة والأصناف والإجراءات المتاحة.")}
        actions={<BranchFilter className="h-10 w-auto min-w-44 gap-2 rounded-xl" />}
      />
      <ApiStatusBanner
        isLoading={branchesQ.isLoading || (branches.length > 0 && activeQuery.isLoading)}
        errorMessage={errMsg}
        onRetry={() => void (branches.length > 0 ? activeQuery.refetch() : branchesQ.refetch())}
      />
      {failedBranches.length > 0 && (
        <div className="mb-4 rounded-xl border border-warning/40 bg-warning-soft px-4 py-3 text-sm text-warning">
          {t(
            `Some branches failed to load (${failedBranches.length}/${allBranchIds.length}). Showing partial results.`,
            `تعذر تحميل بعض الفروع (${failedBranches.length}/${allBranchIds.length}). تُعرض نتائج جزئية.`,
          )}
        </div>
      )}

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={t("Search by #, table, guest, or item…", "ابحث برقم الطلب أو الطاولة أو الضيف أو الصنف…")}
          className="sm:max-w-sm"
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="sm:w-48">
            <SelectValue placeholder={t("All statuses", "كل الحالات")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("All statuses", "كل الحالات")}</SelectItem>
            {statuses.map((st) => (
              <SelectItem key={st} value={st}>{st}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {noBranchYet ? (
        <div className="surface-card p-8 text-center text-sm text-muted-foreground">
          {t("No branch found yet. Create a branch to load orders.", "لا يوجد فرع بعد. أنشئ فرعًا لعرض الطلبات.")}
        </div>
      ) : !activeQuery.isLoading && !activeQuery.isError && items.length === 0 ? (
        <div className="surface-card p-8 text-center text-sm text-muted-foreground">
          {allItems.length === 0
            ? t("No orders found for the selected branch.", "لا توجد طلبات للفرع المحدد.")
            : t("No orders match your search or filter.", "لا توجد طلبات مطابقة للبحث أو التصفية.")}
        </div>
      ) : (
        <div className="surface-card divide-y">
          {items.map((o) => (
            <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm transition-colors hover:bg-muted/40">
              <button
                type="button"
                className="min-w-0 flex-1 space-y-1 text-start"
                onClick={() => setSelectedOrderId(o.id)}
              >
                <p className="font-semibold">
                  #{o.number} {o.tableNumber ? `· ${t("Table", "طاولة")} ${o.tableNumber}` : ""} · <span className="num">{money(o.totalAmount)}</span>
                </p>
                <p className="text-xs text-muted-foreground">{o.customerName || o.serviceType} · {relative(o.submittedAt)}</p>
                {o.items.length > 0 && (
                  <p className="truncate text-xs text-muted-foreground">
                    {o.items.map((line) => `${line.quantity}× ${line.productName}${line.sizeName ? ` (${line.sizeName})` : ""}`).join(" · ")}
                  </p>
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
                      disabled={acceptMut.isPending || rejectMut.isPending}
                      onClick={() =>
                        acceptMut.mutate(o.id, {
                          onSuccess: () => toast.success(t("Order accepted", "تم قبول الطلب")),
                          onError: (e) => toast.error(e instanceof ApiError ? e.toUserMessage(lang) : t("Accept failed", "فشل قبول الطلب")),
                        })
                      }
                    >
                      {acceptMut.isPending ? <Loader2 className="animate-spin" /> : <Check />}
                      {t("Accept", "قبول")}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={acceptMut.isPending || rejectMut.isPending}
                      onClick={() => {
                        setRejectReason("");
                        setRejectErr(null);
                        setRejectingId(o.id);
                      }}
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
        canDecide={canDecide}
      />

      <Dialog open={Boolean(rejectingId)} onOpenChange={(open) => !open && setRejectingId(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("Reject order", "رفض الطلب")}</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!rejectingId) return;
              const trimmed = rejectReason.trim();
              if (!trimmed) {
                setRejectErr(t("Rejection reason is required.", "سبب الرفض مطلوب."));
                return;
              }
              setRejectErr(null);
              rejectMut.mutate(
                { orderId: rejectingId, body: { reason: trimmed } },
                {
                  onSuccess: () => {
                    setRejectingId(null);
                    toast.success(t("Order rejected", "تم رفض الطلب"));
                  },
                  onError: (err) => {
                    setRejectErr(
                      firstFieldError(err, "reason", "Reason") ??
                        (err instanceof ApiError ? err.toUserMessage(lang) : t("Reject failed", "فشل رفض الطلب")),
                    );
                  },
                },
              );
            }}
          >
            <Field label={t("Rejection reason", "سبب الرفض")} required error={rejectErr ?? undefined}>
              <Textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => { setRejectReason(e.target.value); setRejectErr(null); }}
                placeholder={t("e.g. Item out of stock…", "مثال: الصنف غير متوفر…")}
                autoFocus
              />
            </Field>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setRejectingId(null)}>{t("Cancel", "إلغاء")}</Button>
              <Button type="submit" variant="destructive" disabled={rejectMut.isPending}>
                {t("Confirm reject", "تأكيد الرفض")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
