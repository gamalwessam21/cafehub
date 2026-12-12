import { FlaskConical } from "lucide-react";
import { useI18n } from "@/i18n";
import { cn } from "@/shared/utils/cn";

/** Visible marker on anything simulated (payments, printers, WiFi, AI, OCR). */
export function DemoTag({ className, label }: { className?: string; label?: string }) {
  const { t } = useI18n();
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-md border border-dashed border-secondary/50 bg-warning-soft px-1.5 py-0.5 text-[11px] font-semibold text-warning", className)}>
      <FlaskConical className="size-3" aria-hidden />
      {label ?? t("Demo", "تجريبي")}
    </span>
  );
}
