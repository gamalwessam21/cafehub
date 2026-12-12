import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useI18n } from "@/i18n";
import { cn } from "@/shared/utils/cn";

/** Chart series colours come from the shared tokens (--chart-1…5), derived from the landing palette. */
export const CHART = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

const axisTick = { fontSize: 11, fill: "var(--muted-foreground)" };
const compact = (v: number) => (v >= 1000 ? `${Math.round(v / 100) / 10}k` : String(Math.round(v)));

interface TipPayload { value: number; name: string; dataKey?: string; color?: string; stroke?: string; fill?: string }
function TipBox({ active, payload, label, fmt, labelFmt, names }: {
  active?: boolean; payload?: TipPayload[]; label?: string | number; fmt: (n: number) => string; labelFmt?: (l: string | number) => string; names?: Record<string, string>;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-36 rounded-xl border border-border bg-popover px-3 py-2 text-xs shadow-pop" dir="auto">
      {label != null && <p className="mb-1.5 font-semibold text-ink">{labelFmt ? labelFmt(label) : label}</p>}
      {payload.map((p) => (
        <p key={String(p.dataKey ?? p.name)} className="flex items-center gap-2 text-muted-foreground">
          <span className="size-2 shrink-0 rounded-full" style={{ background: p.stroke ?? p.color ?? p.fill }} />
          <span className="flex-1">{names?.[String(p.dataKey)] ?? p.name}</span>
          <span className="num font-semibold text-ink">{fmt(p.value)}</span>
        </p>
      ))}
    </div>
  );
}

/**
 * Time-series area chart. In Arabic the time axis runs right-to-left with the reading direction and the
 * value axis sits on the right; labels are always formatted by the caller so dates stay readable.
 */
export function TrendChart({ data, dataKey, xKey, fmt, height = 260, xFmt, compareKey, names }: {
  data: Record<string, number | string>[]; dataKey: string; xKey: string; fmt: (n: number) => string; height?: number;
  xFmt?: (v: string | number) => string; compareKey?: string; names?: Record<string, string>;
}) {
  const { dir } = useI18n();
  const id = `g-${dataKey}`;
  return (
    <div style={{ height }} dir="ltr" className="chart-reveal">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--coffee)" stopOpacity={0.28} />
              <stop offset="100%" stopColor="var(--coffee)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--border)" vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey={xKey} tickLine={false} axisLine={false} tick={axisTick} tickFormatter={xFmt} reversed={dir === "rtl"} minTickGap={24} />
          <YAxis tickLine={false} axisLine={false} tick={axisTick} width={44} orientation={dir === "rtl" ? "right" : "left"} tickFormatter={compact} />
          <Tooltip content={<TipBox fmt={fmt} labelFmt={xFmt} names={names} />} cursor={{ stroke: "var(--coffee)", strokeOpacity: 0.3 }} />
          {compareKey && <Line type="monotone" dataKey={compareKey} stroke="var(--chart-4)" strokeWidth={2} strokeDasharray="5 5" dot={false} animationDuration={900} />}
          <Area type="monotone" dataKey={dataKey} stroke="var(--espresso)" strokeWidth={2.5} fill={`url(#${id})`} animationDuration={1000} activeDot={{ r: 4, fill: "var(--espresso)" }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BarsChart({ data, dataKey, xKey, fmt, height = 240, xFmt, highlight, names }: {
  data: Record<string, number | string>[]; dataKey: string; xKey: string; fmt: (n: number) => string; height?: number;
  xFmt?: (v: string | number) => string; highlight?: (row: Record<string, number | string>) => boolean; names?: Record<string, string>;
}) {
  const { dir } = useI18n();
  return (
    <div style={{ height }} dir="ltr" className="chart-reveal">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey={xKey} tickLine={false} axisLine={false} tick={axisTick} tickFormatter={xFmt} reversed={dir === "rtl"} minTickGap={8} />
          <YAxis tickLine={false} axisLine={false} tick={axisTick} width={36} orientation={dir === "rtl" ? "right" : "left"} tickFormatter={compact} allowDecimals={false} />
          <Tooltip content={<TipBox fmt={fmt} labelFmt={xFmt} names={names} />} cursor={{ fill: "var(--muted)" }} />
          <Bar dataKey={dataKey} radius={[6, 6, 0, 0]} animationDuration={800} maxBarSize={36}>
            {data.map((row, i) => <Cell key={i} fill={highlight ? (highlight(row) ? "var(--espresso)" : "var(--chart-4)") : "var(--coffee)"} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DonutChart({ data, fmt, height = 200, center }: { data: { name: string; value: number; color?: string }[]; fmt: (n: number) => string; height?: number; center?: { label: string; value: string } }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="@container">
      <div className="flex flex-col items-center gap-5 @sm:flex-row">
        <div style={{ height, width: height }} className="chart-reveal relative shrink-0" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={total ? data : [{ name: "—", value: 1 }]} dataKey="value" nameKey="name" innerRadius="66%" outerRadius="96%" paddingAngle={total ? 2 : 0} stroke="none" animationDuration={900}>
                {(total ? data : [{ color: "var(--muted)" }]).map((d, i) => <Cell key={i} fill={d.color ?? CHART[i % CHART.length]} />)}
              </Pie>
              {total > 0 && <Tooltip content={<TipBox fmt={fmt} />} />}
            </PieChart>
          </ResponsiveContainer>
          {center && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center" dir="auto">
              <div><p className="text-[11px] text-muted-foreground">{center.label}</p><p className="num text-sm font-bold text-ink">{center.value}</p></div>
            </div>
          )}
        </div>
        <ul className="w-full space-y-2.5">
          {data.map((d, i) => (
            <li key={d.name} className="flex items-center gap-2.5 text-sm">
              <span className="size-3 shrink-0 rounded-sm" style={{ background: d.color ?? CHART[i % CHART.length] }} />
              <span className="flex-1 text-muted-foreground">{d.name}</span>
              <span className="num font-semibold">{fmt(d.value)}</span>
              <span className="num w-11 text-end text-xs text-muted-foreground">{total ? Math.round((d.value / total) * 100) : 0}%</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function BarList({ items, fmt }: { items: { label: string; value: number; sub?: string }[]; fmt: (n: number) => string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="space-y-3">
      {items.map((it, i) => (
        <li key={it.label + i}>
          <div className="mb-1 flex items-center justify-between gap-3 text-sm">
            <span className="truncate font-medium">{it.label}</span>
            <span className="num shrink-0 font-semibold">{fmt(it.value)}{it.sub && <span className="ms-2 text-xs font-normal text-muted-foreground">{it.sub}</span>}</span>
          </div>
          <Meter value={it.value} max={max} />
        </li>
      ))}
    </ul>
  );
}

/** Thin horizontal meter that grows from the reading-start edge. */
export function Meter({ value, max, tone = "coffee", className }: { value: number; max: number; tone?: "coffee" | "espresso" | "sage" | "warning" | "danger"; className?: string }) {
  const bg = { coffee: "bg-secondary", espresso: "bg-primary", sage: "bg-sage", warning: "bg-warning", danger: "bg-danger" }[tone];
  return (
    <div className={cn("h-2 overflow-hidden rounded-full bg-muted", className)}>
      <div className={cn("meter-grow h-full rounded-full", bg)} style={{ width: `${Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100))}%` }} />
    </div>
  );
}

/** Proportional split bar (e.g. QR vs captain). Segments follow reading direction. */
export function SplitBar({ parts, className }: { parts: { label: string; value: number; color: string }[]; className?: string }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  return (
    <div className={cn("flex h-3 w-full overflow-hidden rounded-full bg-muted", className)} role="img" aria-label={parts.map((p) => `${p.label} ${p.value}`).join(", ")}>
      {total > 0 && parts.map((p) => <div key={p.label} className="meter-grow h-full first:rounded-s-full last:rounded-e-full" style={{ width: `${(p.value / total) * 100}%`, background: p.color }} />)}
    </div>
  );
}
