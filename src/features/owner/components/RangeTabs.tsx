import { useState } from "react";
import { CalendarRange } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { ar, enUS } from "date-fns/locale";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover";
import { Calendar } from "@/shared/components/ui/calendar";
import { Button } from "@/shared/components/ui/button";
import { useI18n } from "@/i18n";
import { cn } from "@/shared/utils/cn";
import { DAY, startOfDay } from "@/state/demo/util";
import type { CustomRange, RangeKey } from "../hooks/scope";

/** Today / 7 days / 30 days, plus an optional custom range picker (when `onCustom` is given). */
export function RangeTabs({ value, onChange, custom, onCustom, minDate }: {
  value: RangeKey; onChange: (v: RangeKey) => void; custom?: CustomRange; onCustom?: (c: CustomRange) => void; minDate?: number;
}) {
  const { t, dir, lang, dayMonth } = useI18n();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange | undefined>(custom ? { from: new Date(custom.from), to: new Date(custom.to) } : undefined);
  const today = startOfDay(Date.now());
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Tabs value={value === "custom" ? "" : value} onValueChange={(v) => onChange(v as RangeKey)}>
        <TabsList className="rounded-xl bg-muted p-1">
          <TabsTrigger value="today" className="rounded-lg">{t("Today", "اليوم")}</TabsTrigger>
          <TabsTrigger value="7d" className="rounded-lg">{t("7 days", "7 أيام")}</TabsTrigger>
          <TabsTrigger value="30d" className="rounded-lg">{t("30 days", "30 يومًا")}</TabsTrigger>
        </TabsList>
      </Tabs>
      {onCustom && (
        <Popover open={open} onOpenChange={(o) => { setOpen(o); if (o) setDraft(custom ? { from: new Date(custom.from), to: new Date(custom.to) } : undefined); }}>
          <PopoverTrigger asChild>
            <Button variant="outline" className={cn("h-10 rounded-xl", value === "custom" && "border-secondary bg-chip text-primary")} aria-label={t("Custom date range", "نطاق تاريخ مخصص")}>
              <CalendarRange />
              {value === "custom" && custom ? <span className="num">{dayMonth(custom.from)} – {dayMonth(custom.to)}</span> : t("Custom", "مخصص")}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-auto rounded-2xl p-0">
            <Calendar
              mode="range"
              dir={dir}
              locale={lang === "ar" ? ar : enUS}
              numerals="latn"
              numberOfMonths={1}
              selected={draft}
              onSelect={setDraft}
              defaultMonth={draft?.from ?? new Date(today)}
              disabled={[{ after: new Date(today) }, ...(minDate ? [{ before: new Date(startOfDay(minDate)) }] : [])]}
            />
            <div className="flex items-center justify-between gap-2 border-t border-border p-3">
              <p className="text-xs text-muted-foreground">
                {draft?.from ? <span className="num">{dayMonth(draft.from)}{draft.to ? ` – ${dayMonth(draft.to)}` : ""}</span> : t("Pick a start and end day", "اختر يوم البداية والنهاية")}
              </p>
              <Button
                size="sm"
                disabled={!draft?.from}
                onClick={() => {
                  if (!draft?.from) return;
                  const from = startOfDay(draft.from.getTime());
                  const to = startOfDay((draft.to ?? draft.from).getTime());
                  onCustom({ from, to: Math.max(from, Math.min(to, today + DAY - 1)) });
                  setOpen(false);
                }}
              >
                {t("Apply", "تطبيق")}
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}
