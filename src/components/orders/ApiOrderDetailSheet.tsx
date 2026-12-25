import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Clock, Info, Loader2, PlusCircle, ShieldAlert, X } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { ApiStatusBanner } from "@/shared/components/ui/ApiStatusBanner";
import { Button } from "@/shared/components/ui/button";
import { Field } from "@/shared/components/ui/Field";
import { Textarea } from "@/shared/components/ui/textarea";
import { useI18n } from "@/i18n";
import { useTenantOrderDetailQuery } from "@/backend/query/use-api-queries";
import { useAcceptOrderMutation, useRejectOrderMutation } from "@/backend/query/use-api-mutations";
import { ApiError, firstFieldError } from "@/backend/errors/api-error";

interface ApiOrderDetailSheetProps {
  slug: string | null;
  orderId: string | null;
  onOpenChange: (open: boolean) => void;
  /** Shows a quick link to /staff/new-order when inside the staff workspace. */
  showNewOrderLink?: boolean;
  canDecide?: boolean;
}

export function ApiOrderDetailSheet({
  slug,
  orderId,
  onOpenChange,
  showNewOrderLink = false,
  canDecide = true,
}: ApiOrderDetailSheetProps) {
  const { t, lang, money, dateTime, relative } = useI18n();
  const detailQ = useTenantOrderDetailQuery(slug, orderId, Boolean(slug && orderId));
  const acceptMut = useAcceptOrderMutation(slug ?? "");
  const rejectMut = useRejectOrderMutation(slug ?? "");

  const [rejectMode, setRejectMode] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonErr, setReasonErr] = useState<string | null>(null);

  const o = detailQ.data;
  const isPending = o ? /pending/i.test(String(o.status)) : false;
  const errMsg = detailQ.error instanceof ApiError
    ? detailQ.error.toUserMessage(lang)
    : detailQ.isError
      ? t("Failed to load order details.", "تعذر تحميل تفاصيل الطلب.")
      : null;

  const resetReject = () => {
    setRejectMode(false);
    setReason("");
    setReasonErr(null);
  };

  return (
    <Sheet
      open={Boolean(orderId)}
      onOpenChange={(open) => {
        if (!open) resetReject();
        onOpenChange(open);
      }}
    >
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader className="text-start">
          <SheetTitle className="flex flex-wrap items-center gap-2">
            {o ? (
              <>
                <span className="num">#{String(o.orderNumber)}</span>
                <StatusBadge status={String(o.status)} />
              </>
            ) : (
              t("Order details", "تفاصيل الطلب")
            )}
          </SheetTitle>
          <SheetDescription>
            {o
              ? `${o.guestDisplayName} · ${o.tableNumber != null ? `${t("Table", "طاولة")} ${o.tableNumber}` : o.serviceType}`
              : t("Live order details from CafeHub backend.", "تفاصيل الطلب المباشرة من خادم CafeHub.")}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-4 space-y-5">
          <ApiStatusBanner
            isLoading={detailQ.isLoading}
            errorMessage={errMsg}
            onRetry={() => void detailQ.refetch()}
          />

          {o && (
            <>
              {o.suggestMute && (
                <div className="flex items-center gap-2 rounded-xl border border-warning/40 bg-warning-soft px-3 py-2 text-xs text-warning">
                  <ShieldAlert className="size-4 shrink-0" />
                  <span>{t("System flagged repeated noise from this guest device.", "نبّه النظام إلى تكرار طلبات مزعجة من هذا الجهاز.")}</span>
                </div>
              )}

              <dl className="grid grid-cols-2 gap-3 rounded-2xl bg-tint p-4 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">{t("Guest name", "اسم الضيف")}</dt>
                  <dd className="font-semibold">{o.guestDisplayName || "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">{t("Table / Service", "الطاولة / الخدمة")}</dt>
                  <dd className="font-semibold">
                    {o.tableNumber != null ? `${t("Table", "طاولة")} ${o.tableNumber}` : "—"} · {o.serviceType}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">{t("Submitted", "وقت الإرسال")}</dt>
                  <dd className="num text-xs font-medium">{dateTime(o.submittedAt)} ({relative(o.submittedAt)})</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">{t("Last updated", "آخر تحديث")}</dt>
                  <dd className="num text-xs font-medium">{dateTime(o.updatedAt)}</dd>
                </div>
                {o.responseDeadline && (
                  <div className="col-span-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="size-3.5" />
                    <span>{t("Response deadline", "الموعد النهائي للرد")}: <span className="num font-semibold text-ink">{dateTime(o.responseDeadline)}</span></span>
                  </div>
                )}
              </dl>

              <div>
                <h3 className="mb-2 text-sm font-bold">
                  {t("Order items", "أصناف الطلب")} ({o.items.length})
                </h3>
                <ul className="divide-y rounded-2xl border">
                  {o.items.map((line, idx) => (
                    <li key={`${line.productName}-${idx}`} className="flex items-start gap-3 p-3 text-sm">
                      <span className="num grid size-7 shrink-0 place-items-center rounded-lg bg-chip text-xs font-bold text-primary">
                        {line.quantity}×
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{line.productName}</p>
                        <p className="text-xs text-muted-foreground">
                          {line.sizeName}
                          {line.stationName ? ` · ${line.stationName}` : ""}
                        </p>
                        {line.addonNames && line.addonNames.length > 0 && (
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            + {line.addonNames.join(" · ")}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-center justify-between border-t pt-3 text-base font-bold">
                  <span>{t("Total", "الإجمالي")}</span>
                  <span className="num">{money(Number(o.totalAmount ?? 0))}</span>
                </div>
              </div>

              {canDecide && isPending && slug && !rejectMode && (
                <div className="flex flex-wrap gap-2">
                  <Button
                    className="flex-1"
                    disabled={acceptMut.isPending || rejectMut.isPending}
                    onClick={() =>
                      acceptMut.mutate(o.id, {
                        onSuccess: () => {
                          toast.success(t("Order accepted", "تم قبول الطلب"));
                          void detailQ.refetch();
                        },
                        onError: (e) =>
                          toast.error(e instanceof ApiError ? e.toUserMessage(lang) : t("Accept failed", "فشل قبول الطلب")),
                      })
                    }
                  >
                    {acceptMut.isPending ? <Loader2 className="animate-spin" /> : <Check />}
                    {t("Accept order", "قبول الطلب")}
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    disabled={acceptMut.isPending || rejectMut.isPending}
                    onClick={() => {
                      setReason("");
                      setReasonErr(null);
                      setRejectMode(true);
                    }}
                  >
                    <X />
                    {t("Reject order", "رفض الطلب")}
                  </Button>
                </div>
              )}

              {canDecide && isPending && slug && rejectMode && (
                <form
                  className="space-y-3 rounded-2xl border border-destructive/30 bg-danger-soft/40 p-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const trimmed = reason.trim();
                    if (!trimmed) {
                      setReasonErr(t("Rejection reason is required.", "سبب الرفض مطلوب."));
                      return;
                    }
                    setReasonErr(null);
                    rejectMut.mutate(
                      { orderId: o.id, body: { reason: trimmed } },
                      {
                        onSuccess: () => {
                          toast.success(t("Order rejected", "تم رفض الطلب"));
                          resetReject();
                          void detailQ.refetch();
                        },
                        onError: (err) => {
                          const fieldMsg = firstFieldError(err, "reason", "Reason");
                          setReasonErr(fieldMsg ?? (err instanceof ApiError ? err.toUserMessage(lang) : t("Reject failed", "فشل الرفض")));
                        },
                      },
                    );
                  }}
                >
                  <Field label={t("Rejection reason", "سبب الرفض")} required error={reasonErr ?? undefined}>
                    <Textarea
                      rows={3}
                      value={reason}
                      onChange={(e) => { setReason(e.target.value); setReasonErr(null); }}
                      placeholder={t("e.g. Item out of stock…", "مثال: الصنف غير متوفر…")}
                      autoFocus
                    />
                  </Field>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={resetReject}>
                      {t("Cancel", "إلغاء")}
                    </Button>
                    <Button type="submit" variant="destructive" size="sm" disabled={rejectMut.isPending}>
                      {rejectMut.isPending ? <Loader2 className="animate-spin" /> : <X />}
                      {t("Confirm reject", "تأكيد الرفض")}
                    </Button>
                  </div>
                </form>
              )}

              <div className="flex items-start gap-2 rounded-xl border border-border bg-muted/50 p-3 text-xs text-muted-foreground">
                <Info className="mt-0.5 size-4 shrink-0 text-secondary" />
                <div className="space-y-2">
                  <p>
                    {t(
                      "Editing line items on an already submitted order is not supported by the backend API yet (only Accept / Reject on pending orders).",
                      "تعديل أصناف طلب تم إرساله بالفعل غير مدعوم في واجهة الخادم الحالية (المتاح فقط قبول أو رفض الطلبات المعلّقة).",
                    )}
                  </p>
                  {showNewOrderLink && (
                    <Button asChild variant="outline" size="sm">
                      <Link to="/staff/new-order" onClick={() => onOpenChange(false)}>
                        <PlusCircle className="size-3.5" />
                        {t("Add new order for table", "إضافة طلب جديد للطاولة")}
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
