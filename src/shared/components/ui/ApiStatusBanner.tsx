import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { Button } from "./button";
import { useI18n } from "@/i18n";

export function ApiStatusBanner({
  isLoading,
  errorMessage,
  onRetry,
}: {
  isLoading: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
}) {
  const { t } = useI18n();
  if (isLoading) {
    return (
      <div className="mb-4 flex items-center gap-2 rounded-2xl border bg-card px-4 py-3 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin text-secondary" />
        <span>{t("Loading live data from CafeHub API…", "جارٍ تحميل البيانات المباشرة من خادم CafeHub…")}</span>
      </div>
    );
  }
  if (errorMessage) {
    return (
      <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-danger-soft px-4 py-3 text-sm text-destructive">
        <span className="flex items-center gap-2 font-medium">
          <AlertCircle className="size-4 shrink-0" />
          {errorMessage}
        </span>
        {onRetry && (
          <Button size="sm" variant="outline" onClick={onRetry}>
            <RefreshCw className="size-3.5" />
            {t("Retry", "إعادة المحاولة")}
          </Button>
        )}
      </div>
    );
  }
  return null;
}
