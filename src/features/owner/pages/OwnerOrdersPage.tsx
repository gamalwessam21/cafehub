import { useMemo, useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/layouts/PageHeader";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { OrderFeed } from "@/components/orders/OrderFeed";
import { BranchFilter } from "../components/BranchFilter";
import { useOwnerScope } from "../hooks/scope";
import { useI18n } from "@/i18n";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { hasTenantPermission, resolveOptionalBranchId, useSelectedBranchFilter } from "@/backend/tenant/branch-context";
import { useTenantBranchesQuery, useTenantMeQuery, useTenantOrdersMultiBranchQuery, useTenantOrdersQuery } from "@/backend/query/use-api-queries";
import { useAcceptOrderMutation, useRejectOrderMutation } from "@/backend/query/use-api-mutations";
import { adaptApiOrderFeedItem } from "@/backend/adapters/domain-adapters";
import { ApiError } from "@/backend/errors/api-error";

export function OwnerOrdersPage({ order }: { order?: string }) {
  const isApi = resolveDomainSource("owner") === "api";
  if (isApi) return <ApiOwnerOrders />;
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

function ApiOwnerOrders() {
  const { t, lang, money, relative } = useI18n();
  const slug = getActiveTenantSlug();
  const [branchFilter] = useSelectedBranchFilter(slug);
  const meQ = useTenantMeQuery(slug, true);
  const canReadBranches = hasTenantPermission(meQ.data, "branches.read");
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
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("Unavailable");

  const activeQuery = isMulti ? multiQ : singleQ;
  const rawItems = isMulti ? (multiQ.data?.items ?? []) : (singleQ.data?.items ?? []);
  const items = rawItems.map(adaptApiOrderFeedItem);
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
        description={t("Live orders loaded from CafeHub backend.", "الطلبات المباشرة المحمّلة من خادم CafeHub.")}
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
      {noBranchYet ? (
        <div className="surface-card p-8 text-center text-sm text-muted-foreground">
          {t("No branch found yet. Create a branch to load orders.", "لا يوجد فرع بعد. أنشئ فرعًا لعرض الطلبات.")}
        </div>
      ) : !activeQuery.isLoading && !activeQuery.isError && items.length === 0 ? (
        <div className="surface-card p-8 text-center text-sm text-muted-foreground">
          {t("No orders found for the selected branch.", "لا توجد طلبات للفرع المحدد.")}
        </div>
      ) : (
        <div className="surface-card divide-y">
          {items.map((o) => (
            <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
              <div className="space-y-1">
                <p className="font-semibold">
                  #{o.number} {o.tableNumber ? `· ${t("Table", "طاولة")} ${o.tableNumber}` : ""} · <span className="num">{money(o.totalAmount)}</span>
                </p>
                <p className="text-xs text-muted-foreground">{o.customerName || o.serviceType} · {relative(o.submittedAt)}</p>
                {o.items.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {o.items.map((line) => `${line.quantity}× ${line.productName}${line.sizeName ? ` (${line.sizeName})` : ""}`).join(" · ")}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={o.status} />
                {slug && /pending/i.test(o.status) && (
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
                        setRejectReason("Unavailable");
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
      <Dialog open={Boolean(rejectingId)} onOpenChange={(open) => !open && setRejectingId(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("Reject order", "رفض الطلب")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder={t("Rejection reason", "سبب الرفض")}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRejectingId(null)}>{t("Cancel", "إلغاء")}</Button>
              <Button
                variant="destructive"
                disabled={rejectMut.isPending || !rejectReason.trim()}
                onClick={() => {
                  if (!rejectingId) return;
                  rejectMut.mutate(
                    { orderId: rejectingId, body: { reason: rejectReason.trim() } },
                    {
                      onSuccess: () => {
                        setRejectingId(null);
                        toast.success(t("Order rejected", "تم رفض الطلب"));
                      },
                      onError: (e) => toast.error(e instanceof ApiError ? e.toUserMessage(lang) : t("Reject failed", "فشل رفض الطلب")),
                    },
                  );
                }}
              >
                {t("Confirm reject", "تأكيد الرفض")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
