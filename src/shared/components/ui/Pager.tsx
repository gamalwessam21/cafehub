import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { useI18n } from "@/i18n";

export function usePaged<T>(items: T[], page: number, size = 10) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const p = Math.min(page, pages);
  return { rows: items.slice((p - 1) * size, p * size), pages, page: p, total: items.length };
}

export function Pager({ page, pages, total, onPage }: { page: number; pages: number; total: number; onPage: (p: number) => void }) {
  const { t, num } = useI18n();
  if (total === 0) return null;
  return (
    <div className="flex items-center justify-between gap-3 pt-4 text-sm text-muted-foreground">
      <span>{t(`${num(total)} results · page ${page} of ${pages}`, `${num(total)} نتيجة · صفحة ${page} من ${pages}`)}</span>
      <div className="flex gap-1">
        <Button variant="outline" size="icon-sm" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label={t("Previous page", "الصفحة السابقة")}><ChevronLeft className="flip-rtl" /></Button>
        <Button variant="outline" size="icon-sm" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label={t("Next page", "الصفحة التالية")}><ChevronRight className="flip-rtl" /></Button>
      </div>
    </div>
  );
}
