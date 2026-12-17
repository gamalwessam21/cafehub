import { Check, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/layouts/PageHeader";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { Button } from "@/shared/components/ui/button";
import { OrderFeed } from "@/components/orders/OrderFeed";
import { useOwnerScope } from "../hooks/scope";
import { useI18n } from "@/i18n";
import { resolveDomainSource } from "@/backend/config/data-source.config";
import { getActiveTenantSlug } from "@/backend/tenant/tenant-context";
import { useTenantOrdersQuery } from "@/backend/query/use-api-queries";
import { useAcceptOrderMutation, useRejectOrderMutation } from "@/backend/query/use-api-mutations";
import { adaptApiOrderFeedItem } from "@/backend/adapters/domain-adapters";
import { ApiError } from "@/backend/errors/api-error";

export function OwnerOrdersPage({ order }: { order?: string }) {
  const { t, lang, relative } = useI18n();
  const { cafe, branchId, data } = useOwnerScope();
  const isApi = resolveDomainSource("owner") === "api";
  const slug = getActiveTenantSlug();
  const ordersQuery = useTenantOrdersQuery(slug, isApi);
  const acceptMut = useAcceptOrderMutation(slug ?? "");
  const rejectMut = useRejectOrderMutation(slug ?? "");

  if (isApi) {
    const items = (ordersQuery.data?.items ?? []).map(adaptApiOrderFeedItem);
    const errMsg = !slug
      ? t("Active café slug is missing. Please sign in again.", "معرف المقهى غير متوفر. يرجى تسجيل الدخول مجددًا.")
      : ordersQuery.error instanceof ApiError
        ? ordersQuery.error.toUserMessage(lang)
        : ordersQuery.isError
          ? t("Failed to load orders.", "تعذر تحميل الطلبات.")
          : null;
    return (
      <>
        <PageHeader title={t("Orders & billing", "الطلبات والفواتير")} description={t("Live orders loaded from CafeHub backend.", "الطلبات المباشرة المحمّلة من خادم CafeHub.")} />
        <ApiStatusBanner isLoading={ordersQuery.isLoading} errorMessage={errMsg} onRetry={() => void ordersQuery.refetch()} />
        {items.length > 0 && (
          <div className="surface-card divide-y">
            {items.map((o) => (
              <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                <div>
                  <p className="font-semibold">#{o.number} {o.tableNumber ? `· ${t("Table", "طاولة")} ${o.tableNumber}` : ""}</p>
                  <p className="text-xs text-muted-foreground">{o.customerName || o.serviceType} · {relative(o.submittedAt)}</p>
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
                        onClick={() =>
                          rejectMut.mutate(
                            { orderId: o.id, body: { reason: "Unavailable" } },
                            {
                              onSuccess: () => toast.success(t("Order rejected", "تم رفض الطلب")),
                              onError: (e) => toast.error(e instanceof ApiError ? e.toUserMessage(lang) : t("Reject failed", "فشل رفض الطلب")),
                            },
                          )
                        }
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
      </>
    );
  }

  const target = order ? data.orders.find((o) => o.id === order) : undefined;
  return (
    <>
      <PageHeader title={t("Orders & billing", "الطلبات والفواتير")} description={t("Guest QR and captain-assisted orders share one feed. Order state and payment state are tracked separately.", "طلبات الضيوف وطلبات الكابتن في شاشة واحدة. حالة الطلب وحالة الدفع منفصلتان.")} />
      <OrderFeed key={order ?? "feed"} cafeId={cafe.id} branchId={branchId} initialOpen={target?.id} defaultDate={target && Date.now() - new Date(target.createdAt).getTime() > 86_400_000 ? "all" : "today"} />
    </>
  );
}
