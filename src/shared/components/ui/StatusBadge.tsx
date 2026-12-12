import { Badge } from "@/shared/components/ui/badge";
import { useI18n } from "@/i18n";
import { cn } from "@/shared/utils/cn";

type Tone = "success" | "warning" | "danger" | "info" | "muted" | "secondary" | "coffee" | "default";
const MAP: Record<string, { tone: Tone; en: string; ar: string; pulse?: boolean }> = {
  // order
  pending: { tone: "warning", en: "Waiting acceptance", ar: "بانتظار القبول", pulse: true },
  accepted: { tone: "info", en: "Accepted", ar: "مقبول" },
  preparing: { tone: "coffee", en: "Preparing", ar: "قيد التحضير", pulse: true },
  ready: { tone: "success", en: "Ready", ar: "جاهز" },
  served: { tone: "muted", en: "Served", ar: "تم التقديم" },
  rejected: { tone: "danger", en: "Rejected", ar: "مرفوض" },
  // line
  queued: { tone: "muted", en: "Queued", ar: "في الانتظار" },
  // payment
  confirmed: { tone: "success", en: "Confirmed", ar: "مؤكد" },
  failed: { tone: "danger", en: "Failed", ar: "فشل" },
  paid: { tone: "success", en: "Paid", ar: "مدفوع" },
  refunded: { tone: "muted", en: "Refunded", ar: "مسترد" },
  pay_pending: { tone: "warning", en: "Pending", ar: "قيد الانتظار" },
  // bill
  unpaid: { tone: "warning", en: "Unpaid", ar: "غير مدفوع" },
  partial: { tone: "info", en: "Partially paid", ar: "مدفوع جزئيًا" },
  fully_paid: { tone: "success", en: "Fully paid", ar: "مدفوع بالكامل" },
  cash: { tone: "secondary", en: "Cash", ar: "نقدي" },
  online: { tone: "info", en: "Online", ar: "أونلاين" },
  hybrid: { tone: "coffee", en: "Hybrid", ar: "مختلط" },
  // onboarding
  awaiting_payment: { tone: "muted", en: "Awaiting payment", ar: "بانتظار الدفع" },
  awaiting_review: { tone: "warning", en: "Awaiting review", ar: "بانتظار المراجعة", pulse: true },
  approved: { tone: "success", en: "Approved", ar: "معتمد" },
  not_started: { tone: "muted", en: "Not started", ar: "لم يبدأ" },
  queued_prov: { tone: "info", en: "Queued", ar: "في قائمة الانتظار" },
  running: { tone: "coffee", en: "Provisioning", ar: "جارٍ التجهيز", pulse: true },
  succeeded: { tone: "success", en: "Ready", ar: "جاهز" },
  // tenant / subscription
  active: { tone: "success", en: "Active", ar: "نشط" },
  inactive: { tone: "muted", en: "Inactive", ar: "غير نشط" },
  suspended: { tone: "danger", en: "Suspended", ar: "معلّق" },
  past_due: { tone: "warning", en: "Past due", ar: "متأخر السداد" },
  cancelled: { tone: "muted", en: "Cancelled", ar: "ملغي" },
  // stock
  low: { tone: "warning", en: "Low stock", ar: "مخزون منخفض" },
  near_expiry: { tone: "warning", en: "Near expiry", ar: "قرب الانتهاء" },
  expired: { tone: "danger", en: "Expired", ar: "منتهي" },
  ok: { tone: "success", en: "In stock", ar: "متوفر" },
  // print
  printed: { tone: "success", en: "Printed", ar: "تمت الطباعة" },
  online_printer: { tone: "success", en: "Online", ar: "متصل" },
  offline: { tone: "danger", en: "Offline", ar: "غير متصل" },
  offline_printer: { tone: "danger", en: "Offline", ar: "غير متصل" },
  receive: { tone: "success", en: "Received", ar: "استلام" },
  consume: { tone: "info", en: "Consumed", ar: "استهلاك" },
  waste: { tone: "danger", en: "Waste", ar: "هدر" },
  adjust: { tone: "muted", en: "Adjustment", ar: "تسوية" },
  checked_in: { tone: "success", en: "On shift", ar: "في الوردية", pulse: true },
  checked_out: { tone: "muted", en: "Checked out", ar: "انصرف" },
  absent: { tone: "muted", en: "Not checked in", ar: "لم يسجل" },
  issued: { tone: "info", en: "Issued", ar: "صادر" },
  expired_token: { tone: "muted", en: "Expired", ar: "منتهي" },
  // source
  qr: { tone: "secondary", en: "Guest QR", ar: "QR ضيف" },
  captain: { tone: "coffee", en: "Captain", ar: "كابتن" },
};

export function StatusBadge({ status, className, label }: { status: string; className?: string; label?: string }) {
  const { t } = useI18n();
  const m = MAP[status] ?? { tone: "muted" as Tone, en: status, ar: status };
  return (
    <Badge variant={m.tone as never} className={cn("transition-colors duration-300", className)}>
      <span className={cn("size-1.5 rounded-full bg-current", m.pulse && "status-pulse")} aria-hidden />
      {label ?? t(m.en, m.ar)}
    </Badge>
  );
}
