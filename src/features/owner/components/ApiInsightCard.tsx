import { Lightbulb } from "lucide-react";
import { useI18n } from "@/i18n";
import type { InsightsCard } from "@/backend/contracts/swagger.types";

export function ApiInsightCard({ card, delay = 0 }: { card: InsightsCard; delay?: number }) {
  const { t, num, pct } = useI18n();
  const rawConf = Number(card.confidence);
  const confLabel = Number.isFinite(rawConf)
    ? rawConf <= 1
      ? pct(rawConf * 100)
      : pct(rawConf)
    : String(card.confidence);

  return (
    <article
      className="hover-lift row-in surface-card flex flex-col p-5"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-info-soft text-info">
            <Lightbulb className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="font-bold leading-snug">{card.title}</h3>
          </div>
        </div>
        <span className="num shrink-0 rounded-full bg-chip px-2.5 py-0.5 text-xs font-semibold text-primary">
          {t("Confidence", "الثقة")} {confLabel}
        </span>
      </div>

      {card.evidence.length > 0 && (
        <dl className="mt-4 grid gap-2 rounded-xl bg-tint p-3 text-sm sm:grid-cols-2">
          {card.evidence.map((e, i) => {
            const valNum = typeof e.value === "number" ? e.value : Number(e.value);
            const displayVal =
              typeof e.value === "number" ||
              (typeof e.value === "string" && e.value.trim() !== "" && Number.isFinite(valNum))
                ? num(valNum)
                : String(e.value);
            return (
              <div key={`${e.key}-${i}`} className="flex items-center justify-between gap-2">
                <dt className="truncate text-xs text-muted-foreground">{e.key}</dt>
                <dd className="num shrink-0 font-semibold" dir="auto">
                  {displayVal}
                </dd>
              </div>
            );
          })}
        </dl>
      )}

      <div className="mt-4 rounded-xl border border-border/70 bg-card/70 p-3 text-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t("Recommendation", "التوصية")}
        </p>
        <p className="mt-1 font-medium text-ink">{card.recommendation}</p>
      </div>
    </article>
  );
}
