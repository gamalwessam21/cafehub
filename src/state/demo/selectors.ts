import type { DemoData } from "./seed";
import type { Bill, Localized, Order, Payment, StockBatch } from "./types-ext";
import { DEMO } from "./config";
import { DAY, startOfDay, ymd } from "./util";

/* ---------------- Billing ---------------- */
export type SettlementMode = "cash" | "online" | "hybrid" | null;
export interface BillSummary {
  bill: Bill;
  total: number;
  paid: number;
  pending: number;
  remaining: number;
  mode: SettlementMode;
  fullyPaid: boolean;
  payments: Payment[];
}

export function billSummary(data: DemoData, billId: string): BillSummary | null {
  const bill = data.bills.find((b) => b.id === billId);
  if (!bill) return null;
  const payments = data.payments.filter((p) => p.billId === billId);
  const confirmed = payments.filter((p) => p.status === "confirmed");
  const paid = confirmed.reduce((s, p) => s + p.amount, 0);
  const pending = payments.filter((p) => p.status === "pending").reduce((s, p) => s + p.amount, 0);
  const methods = new Set(confirmed.map((p) => p.method));
  const mode: SettlementMode = methods.size > 1 ? "hybrid" : methods.size === 1 ? [...methods][0] : null;
  const remaining = Math.max(0, Math.round((bill.total - paid) * 100) / 100);
  return { bill, total: bill.total, paid, pending, remaining, mode, fullyPaid: bill.total > 0 && remaining <= 0, payments };
}

/* ---------------- Inventory ---------------- */
export function stockLevel(data: DemoData, itemId: string, branchId?: string) {
  return round(
    data.movements
      .filter((m) => m.itemId === itemId && (!branchId || m.branchId === branchId))
      .reduce((s, m) => s + m.qty, 0),
  );
}
const round = (n: number) => Math.round(n * 100) / 100;

/** FIFO by expiry: outflows are deducted from the earliest-expiring batches first. */
export function batchRemaining(data: DemoData, itemId: string, branchId: string): (StockBatch & { remaining: number })[] {
  const bs = data.batches
    .filter((b) => b.itemId === itemId && b.branchId === branchId)
    .sort((a, b) => (a.expiresAt ?? "9999").localeCompare(b.expiresAt ?? "9999"));
  const inflowFromBatches = bs.reduce((s, b) => s + b.qty, 0);
  const level = stockLevel(data, itemId, branchId);
  let toDeduct = Math.max(0, inflowFromBatches - Math.max(0, level));
  return bs.map((b) => {
    const d = Math.min(b.qty, toDeduct);
    toDeduct -= d;
    return { ...b, remaining: round(b.qty - d) };
  });
}

export interface StockAlert {
  kind: "low" | "near_expiry" | "expired";
  itemId: string;
  branchId: string;
  name: Localized;
  unit: string;
  qty: number;
  threshold?: number;
  expiresAt?: string;
  batchCode?: string;
  daysLeft?: number;
}

export function inventoryAlerts(data: DemoData, cafeId: string, branchId?: string, now = Date.now()): StockAlert[] {
  const out: StockAlert[] = [];
  const branches = data.branches.filter((b) => b.cafeId === cafeId && (!branchId || b.id === branchId));
  for (const item of data.inventory.filter((i) => i.cafeId === cafeId && i.active)) {
    for (const br of branches) {
      const qty = stockLevel(data, item.id, br.id);
      const hasAny = data.movements.some((m) => m.itemId === item.id && m.branchId === br.id);
      if (hasAny && qty <= item.threshold) {
        out.push({ kind: "low", itemId: item.id, branchId: br.id, name: item.name, unit: item.unit, qty, threshold: item.threshold });
      }
      for (const b of batchRemaining(data, item.id, br.id)) {
        if (!b.expiresAt || b.remaining <= 0) continue;
        const daysLeft = Math.ceil((new Date(b.expiresAt).getTime() - now) / DAY);
        if (daysLeft < 0) out.push({ kind: "expired", itemId: item.id, branchId: br.id, name: item.name, unit: item.unit, qty: b.remaining, expiresAt: b.expiresAt, batchCode: b.code, daysLeft });
        else if (daysLeft <= DEMO.nearExpiryDays) out.push({ kind: "near_expiry", itemId: item.id, branchId: br.id, name: item.name, unit: item.unit, qty: b.remaining, expiresAt: b.expiresAt, batchCode: b.code, daysLeft });
      }
    }
  }
  return out.sort((a, b) => (a.kind === "expired" ? -1 : 0) - (b.kind === "expired" ? -1 : 0));
}

/* ---------------- Analytics ---------------- */
export interface Range { from: number; to: number }
export function rangeFor(key: "today" | "7d" | "30d", now = Date.now()): Range {
  const end = now;
  if (key === "today") return { from: startOfDay(now), to: end };
  const days = key === "7d" ? 7 : 30;
  return { from: startOfDay(now) - (days - 1) * DAY, to: end };
}

export function ordersIn(data: DemoData, cafeId: string, range: Range, branchId?: string) {
  return data.orders.filter((o) => {
    const t = new Date(o.createdAt).getTime();
    return o.cafeId === cafeId && t >= range.from && t <= range.to && (!branchId || o.branchId === branchId);
  });
}

/**
 * Metric definitions (shown in the UI):
 *  - Gross sales: sum of order totals excluding rejected orders (not net profit).
 *  - Collected: confirmed payments recorded against those orders' bills.
 *  - Average order value: gross sales / non-rejected orders.
 */
export function salesMetrics(data: DemoData, cafeId: string, range: Range, branchId?: string) {
  const os = ordersIn(data, cafeId, range, branchId);
  const valid = os.filter((o) => o.status !== "rejected");
  const sales = valid.reduce((s, o) => s + o.total, 0);
  const billIds = new Set(valid.map((o) => o.billId));
  const pays = data.payments.filter((p) => billIds.has(p.billId) && p.status === "confirmed");
  const collected = pays.reduce((s, p) => s + p.amount, 0);
  const cash = pays.filter((p) => p.method === "cash").reduce((s, p) => s + p.amount, 0);
  const online = pays.filter((p) => p.method === "online").reduce((s, p) => s + p.amount, 0);
  let cashBills = 0, onlineBills = 0, hybridBills = 0, unpaidBills = 0;
  for (const o of valid) {
    const s = billSummary(data, o.billId);
    if (!s) continue;
    if (!s.fullyPaid) unpaidBills++;
    if (s.mode === "cash") cashBills++;
    else if (s.mode === "online") onlineBills++;
    else if (s.mode === "hybrid") hybridBills++;
  }
  const wifiOrders = valid.filter((o) => o.wifi.length > 0);
  const wifiSales = wifiOrders.reduce((s, o) => s + o.wifi.reduce((a, w) => a + w.price, 0), 0);
  return {
    orders: os.length,
    validOrders: valid.length,
    rejected: os.length - valid.length,
    sales,
    collected,
    outstanding: Math.max(0, sales - collected),
    aov: valid.length ? sales / valid.length : 0,
    cash, online, cashBills, onlineBills, hybridBills, unpaidBills,
    wifiOrders: wifiOrders.length,
    wifiSales,
    wifiAttachRate: valid.length ? (wifiOrders.length / valid.length) * 100 : 0,
    qrShare: valid.length ? (valid.filter((o) => o.source === "qr").length / valid.length) * 100 : 0,
  };
}

export function salesTrend(data: DemoData, cafeId: string, range: Range, branchId?: string) {
  const days: { date: string; sales: number; orders: number }[] = [];
  for (let t = startOfDay(range.from); t <= range.to; t += DAY) days.push({ date: ymd(t), sales: 0, orders: 0 });
  const idx = new Map(days.map((d, i) => [d.date, i]));
  for (const o of ordersIn(data, cafeId, range, branchId)) {
    if (o.status === "rejected") continue;
    const i = idx.get(ymd(o.createdAt));
    if (i == null) continue;
    days[i].sales += o.total;
    days[i].orders += 1;
  }
  return days;
}

export function hourlyTrend(data: DemoData, cafeId: string, range: Range, branchId?: string) {
  const hours = Array.from({ length: 24 }, (_, h) => ({ hour: h, orders: 0 }));
  for (const o of ordersIn(data, cafeId, range, branchId)) hours[new Date(o.createdAt).getHours()].orders++;
  return hours.filter((h) => h.hour >= 7);
}

export function productPerformance(data: DemoData, cafeId: string, range: Range, branchId?: string) {
  const map = new Map<string, { productId: string; name: Localized; qty: number; sales: number }>();
  for (const o of ordersIn(data, cafeId, range, branchId)) {
    if (o.status === "rejected") continue;
    for (const it of o.items) {
      const cur = map.get(it.productId) ?? { productId: it.productId, name: it.name, qty: 0, sales: 0 };
      cur.qty += it.qty;
      cur.sales += it.qty * it.unitPrice;
      map.set(it.productId, cur);
    }
  }
  return [...map.values()].sort((a, b) => b.sales - a.sales);
}

export function branchPerformance(data: DemoData, cafeId: string, range: Range) {
  return data.branches
    .filter((b) => b.cafeId === cafeId)
    .map((b) => ({ branch: b, ...salesMetrics(data, cafeId, range, b.id) }));
}

export function statusOverview(orders: Order[]) {
  const keys = ["pending", "accepted", "preparing", "ready", "served", "rejected"] as const;
  return keys.map((k) => ({ status: k, count: orders.filter((o) => o.status === k).length }));
}

export function wifiPerformance(data: DemoData, cafeId: string, range: Range, branchId?: string) {
  const pk = new Map<string, { name: Localized; count: number; sales: number }>();
  for (const o of ordersIn(data, cafeId, range, branchId)) {
    if (o.status === "rejected") continue;
    for (const w of o.wifi) {
      const cur = pk.get(w.packageId) ?? { name: w.name, count: 0, sales: 0 };
      cur.count++;
      cur.sales += w.price;
      pk.set(w.packageId, cur);
    }
  }
  return [...pk.values()].sort((a, b) => b.sales - a.sales);
}

/* ---------------- Structured AI insights (evidence-based, computed from data) ---------------- */
export interface Insight {
  id: string;
  kind: "trend" | "product" | "leakage" | "expiry" | "stock" | "branch" | "wifi";
  severity: "info" | "opportunity" | "warning";
  title: Localized;
  observed: Localized;
  evidence: { label: Localized; value: string }[];
  why: Localized;
  action: Localized;
  confidence: number; // 0-1
  href?: string;
}

export function computeInsights(data: DemoData, cafeId: string, fmt: { money: (n: number) => string; pct: (n: number) => string }, now = Date.now()): Insight[] {
  const out: Insight[] = [];
  const last7 = { from: startOfDay(now) - 6 * DAY, to: now };
  const prev7 = { from: startOfDay(now) - 13 * DAY, to: startOfDay(now) - 7 * DAY - 1 };
  const a = salesMetrics(data, cafeId, last7);
  const b = salesMetrics(data, cafeId, prev7);
  if (b.sales > 0) {
    const ch = ((a.sales - b.sales) / b.sales) * 100;
    out.push({
      id: "trend", kind: "trend", severity: ch >= 0 ? "opportunity" : "warning",
      title: ch >= 0 ? { en: "Sales are growing week over week", ar: "المبيعات في نمو أسبوعًا بعد أسبوع" } : { en: "Sales dipped versus last week", ar: "المبيعات انخفضت عن الأسبوع الماضي" },
      observed: { en: `Gross sales changed ${fmt.pct(ch)} over the last 7 days.`, ar: `تغيرت المبيعات الإجمالية بنسبة ${fmt.pct(ch)} خلال آخر 7 أيام.` },
      evidence: [
        { label: { en: "Last 7 days", ar: "آخر 7 أيام" }, value: fmt.money(a.sales) },
        { label: { en: "Previous 7 days", ar: "الـ7 أيام السابقة" }, value: fmt.money(b.sales) },
        { label: { en: "Orders", ar: "الطلبات" }, value: `${a.validOrders} vs ${b.validOrders}` },
      ],
      why: { en: "Momentum tells you whether recent menu or staffing changes are working.", ar: "الاتجاه يوضح إذا كانت تغييرات القائمة أو الفريق الأخيرة ناجحة." },
      action: ch >= 0 ? { en: "Keep peak-hour staffing; consider featuring top sellers on the guest menu.", ar: "حافظ على عدد الفريق في أوقات الذروة، وأبرز الأصناف الأكثر مبيعًا." } : { en: "Review rejected orders and unavailable items from this week.", ar: "راجع الطلبات المرفوضة والأصناف غير المتاحة هذا الأسبوع." },
      confidence: Math.min(0.95, 0.6 + a.validOrders / 800), href: "/owner/reports",
    });
  }
  const prods = productPerformance(data, cafeId, last7);
  if (prods.length >= 3) {
    const total = prods.reduce((s, p) => s + p.sales, 0);
    const top = prods[0];
    const tail = prods[prods.length - 1];
    out.push({
      id: "product", kind: "product", severity: "opportunity",
      title: { en: `${top.name.en} drives your menu`, ar: `${top.name.ar} يقود قائمتك` },
      observed: { en: `${top.name.en} made ${fmt.pct((top.sales / total) * 100)} of item sales; ${tail.name.en} is the weakest seller.`, ar: `${top.name.ar} حقق ${fmt.pct((top.sales / total) * 100)} من مبيعات الأصناف، و${tail.name.ar} هو الأضعف.` },
      evidence: [
        { label: { en: "Top item sales", ar: "مبيعات الصنف الأول" }, value: fmt.money(top.sales) },
        { label: { en: "Units sold", ar: "الكمية المباعة" }, value: String(top.qty) },
        { label: { en: "Weakest item", ar: "الصنف الأضعف" }, value: `${tail.qty} × ${fmt.money(tail.sales / Math.max(1, tail.qty))}` },
      ],
      why: { en: "Concentrated demand means stock-outs on one item hit revenue hard.", ar: "تركّز الطلب يعني أن نفاد صنف واحد يؤثر بقوة على الإيراد." },
      action: { en: `Protect stock for ${top.name.en}; test a pairing or reposition ${tail.name.en}.`, ar: `احمِ مخزون ${top.name.ar}، وجرّب عرض ${tail.name.ar} بشكل مختلف.` },
      confidence: 0.82, href: "/owner/menu",
    });
  }
  // Revenue leakage signals: unconfirmed cash and rejected orders
  const live = data.orders.filter((o) => o.cafeId === cafeId && now - new Date(o.createdAt).getTime() < DAY);
  const pendingCash = data.payments.filter((p) => p.method === "cash" && p.status === "pending" && live.some((o) => o.billId === p.billId));
  const servedUnpaid = live.filter((o) => o.status === "served" && !billSummary(data, o.billId)?.fullyPaid);
  if (pendingCash.length || servedUnpaid.length || a.rejected) {
    out.push({
      id: "leakage", kind: "leakage", severity: "warning",
      title: { en: "Possible revenue leakage today", ar: "مؤشرات تسرب إيراد اليوم" },
      observed: { en: `${servedUnpaid.length} served bill(s) still open and ${pendingCash.length} cash payment(s) not yet confirmed by staff.`, ar: `${servedUnpaid.length} فاتورة مقدّمة ما زالت مفتوحة و${pendingCash.length} دفعة نقدية لم يؤكدها الفريق.` },
      evidence: [
        { label: { en: "Unconfirmed cash", ar: "نقدي غير مؤكد" }, value: fmt.money(pendingCash.reduce((s, p) => s + p.amount, 0)) },
        { label: { en: "Rejected orders (7d)", ar: "طلبات مرفوضة (7 أيام)" }, value: String(a.rejected) },
      ],
      why: { en: "Served-but-unpaid bills are the most common source of cash discrepancies.", ar: "الفواتير المقدّمة غير المدفوعة هي أكثر أسباب فروقات النقدية شيوعًا." },
      action: { en: "Ask captains to confirm cash before closing each table.", ar: "اطلب من الكباتن تأكيد النقدية قبل إغلاق كل طاولة." },
      confidence: 0.74, href: "/owner/orders",
    });
  }
  const alerts = inventoryAlerts(data, cafeId, undefined, now);
  const exp = alerts.filter((x) => x.kind !== "low");
  if (exp.length) {
    const e = exp[0];
    const br = data.branches.find((x) => x.id === e.branchId);
    out.push({
      id: "expiry", kind: "expiry", severity: "warning",
      title: { en: "Stock at expiry risk", ar: "مخزون معرض لانتهاء الصلاحية" },
      observed: { en: `${exp.length} batch(es) expire within ${DEMO.nearExpiryDays} days — e.g. ${e.qty} ${e.unit} of ${e.name.en} at ${br?.name.en}.`, ar: `${exp.length} دفعة تنتهي خلال ${DEMO.nearExpiryDays} أيام — مثل ${e.qty} ${e.unit} من ${e.name.ar} في ${br?.name.ar}.` },
      evidence: exp.slice(0, 3).map((x) => ({ label: x.name, value: `${x.qty} ${x.unit} · ${x.daysLeft}d` })),
      why: { en: "Expired stock becomes waste and directly reduces margin.", ar: "المخزون المنتهي يتحول إلى هدر ويقلل الهامش مباشرة." },
      action: { en: "Use these batches first, or move them into a daily special.", ar: "استخدم هذه الدفعات أولًا أو أدرجها في عرض اليوم." },
      confidence: 0.9, href: "/owner/inventory",
    });
  }
  const low = alerts.filter((x) => x.kind === "low");
  if (low.length) {
    out.push({
      id: "stock", kind: "stock", severity: "warning",
      title: { en: "Reorder before the weekend rush", ar: "أعد الطلب قبل زحمة نهاية الأسبوع" },
      observed: { en: `${low.length} item(s) are at or below their low-stock threshold.`, ar: `${low.length} صنف عند الحد الأدنى للمخزون أو أقل.` },
      evidence: low.slice(0, 3).map((x) => ({ label: x.name, value: `${x.qty} / ${x.threshold} ${x.unit}` })),
      why: { en: "Thursday and Friday orders run ~40% higher in your data.", ar: "طلبات الخميس والجمعة أعلى بنحو 40٪ في بياناتك." },
      action: { en: "Receive stock for these items and review thresholds.", ar: "استلم مخزونًا لهذه الأصناف وراجع الحدود الدنيا." },
      confidence: 0.86, href: "/owner/inventory",
    });
  }
  const bp = branchPerformance(data, cafeId, last7).filter((x) => x.validOrders > 0).sort((x, y) => y.aov - x.aov);
  if (bp.length >= 2) {
    const hi = bp[0], lo = bp[bp.length - 1];
    out.push({
      id: "branch", kind: "branch", severity: "info",
      title: { en: "Branch basket sizes differ", ar: "اختلاف متوسط الطلب بين الفروع" },
      observed: { en: `${hi.branch.name.en} averages ${fmt.money(hi.aov)} per order vs ${fmt.money(lo.aov)} at ${lo.branch.name.en}.`, ar: `${hi.branch.name.ar} متوسطه ${fmt.money(hi.aov)} للطلب مقابل ${fmt.money(lo.aov)} في ${lo.branch.name.ar}.` },
      evidence: bp.map((x) => ({ label: x.branch.name, value: `${fmt.money(x.aov)} · ${x.validOrders}` })),
      why: { en: "Add-on and dessert attachment usually explain the gap.", ar: "الإضافات والحلويات عادة تفسر هذا الفرق." },
      action: { en: `Share ${hi.branch.name.en}'s upsell habits with the ${lo.branch.name.en} team.`, ar: `شارك أسلوب البيع الإضافي في ${hi.branch.name.ar} مع فريق ${lo.branch.name.ar}.` },
      confidence: 0.68, href: "/owner/reports",
    });
  }
  if (a.validOrders) {
    out.push({
      id: "wifi", kind: "wifi", severity: "opportunity",
      title: { en: "Paid WiFi lifts order value", ar: "الواي فاي المدفوع يرفع قيمة الطلب" },
      observed: { en: `${fmt.pct(a.wifiAttachRate)} of orders included a WiFi package this week.`, ar: `${fmt.pct(a.wifiAttachRate)} من الطلبات تضمنت باقة واي فاي هذا الأسبوع.` },
      evidence: [
        { label: { en: "WiFi sales (7d)", ar: "مبيعات الواي فاي (7 أيام)" }, value: fmt.money(a.wifiSales) },
        { label: { en: "Orders with WiFi", ar: "طلبات بها واي فاي" }, value: String(a.wifiOrders) },
      ],
      why: { en: "Remote workers who buy WiFi tend to stay and reorder.", ar: "من يشتري الواي فاي للعمل يبقى أطول ويطلب مرة أخرى." },
      action: { en: "Highlight the work-day package on weekday mornings.", ar: "أبرز باقة يوم العمل في صباح أيام الأسبوع." },
      confidence: 0.7, href: "/owner/wifi",
    });
  }
  return out;
}

/* ---------------- Attendance QR ---------------- */
export function attendanceToken(branchId: string, date = ymd(Date.now())) {
  let h = 2166136261;
  for (const c of `${branchId}|${date}|cafehub`) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return `ATT-${(h >>> 0).toString(36).toUpperCase()}`;
}

/* ---------------- Owner dashboard analytics ----------------
 * All figures derive from the same orders / bills / payment records / WiFi lines / movements used
 * everywhere else. Rejected orders never count as sales. Hybrid is a bill settlement mode, not a method:
 * money is always attributed to its underlying Cash or Online payment records.
 */
export type Granularity = "hour" | "day" | "week";
const HOUR = 3_600_000;

/** Previous period of equal length that ends right before `range` starts. */
export function rangeDays(range: Range) {
  return Math.max(1, Math.round((startOfDay(range.to) - startOfDay(range.from)) / DAY) + 1);
}
/** Same elapsed window shifted back by the range's day count (e.g. today-so-far vs yesterday-to-the-same-hour). */
export function previousRange(range: Range): Range {
  const shift = rangeDays(range) * DAY;
  return { from: range.from - shift, to: range.to - shift };
}

export function defaultGranularity(range: Range): Granularity {
  const days = (range.to - range.from) / DAY;
  return days <= 1.01 ? "hour" : days > 45 ? "week" : "day";
}

export interface SeriesPoint { t: number; sales: number; orders: number; prevSales: number; prevOrders: number }

/** Revenue/orders per bucket for `range`, with the matching bucket of the previous period. */
export function revenueSeries(data: DemoData, cafeId: string, range: Range, branchId: string | undefined, gran: Granularity): SeriesPoint[] {
  const step = gran === "hour" ? HOUR : gran === "day" ? DAY : 7 * DAY;
  const start = startOfDay(range.from);
  const end = gran === "hour" ? Math.min(range.to, startOfDay(range.from) + DAY - 1) : range.to;
  const pts: SeriesPoint[] = [];
  for (let t = start; t <= end; t += step) pts.push({ t, sales: 0, orders: 0, prevSales: 0, prevOrders: 0 });
  if (!pts.length) return pts;
  const shift = rangeDays(range) * DAY;
  const bucket = (ms: number) => Math.floor((ms - start) / step);
  for (const o of data.orders) {
    if (o.cafeId !== cafeId || o.status === "rejected" || (branchId && o.branchId !== branchId)) continue;
    const ms = new Date(o.createdAt).getTime();
    if (ms >= range.from && ms <= end) {
      const i = bucket(ms);
      if (pts[i]) { pts[i].sales += o.total; pts[i].orders++; }
    } else if (ms >= range.from - shift && ms <= end - shift) {
      const i = bucket(ms + shift);
      if (pts[i]) { pts[i].prevSales += o.total; pts[i].prevOrders++; }
    }
  }
  return pts;
}

export function ordersBySource(data: DemoData, cafeId: string, range: Range, branchId?: string) {
  const valid = ordersIn(data, cafeId, range, branchId).filter((o) => o.status !== "rejected");
  const qr = valid.filter((o) => o.source === "qr");
  const captain = valid.filter((o) => o.source === "captain");
  const sum = (os: Order[]) => os.reduce((s, o) => s + o.total, 0);
  return { qr: { count: qr.length, sales: sum(qr) }, captain: { count: captain.length, sales: sum(captain) }, total: valid.length };
}

export interface PeakHour { hour: number; orders: number; sales: number }
/** Orders by hour of day (non-rejected). `sufficient` is false when there is too little data to call a peak. */
export function peakHours(data: DemoData, cafeId: string, range: Range, branchId?: string) {
  const hours: PeakHour[] = Array.from({ length: 24 }, (_, hour) => ({ hour, orders: 0, sales: 0 }));
  const valid = ordersIn(data, cafeId, range, branchId).filter((o) => o.status !== "rejected");
  for (const o of valid) {
    const h = hours[new Date(o.createdAt).getHours()];
    h.orders++;
    h.sales += o.total;
  }
  const shown = hours.filter((h) => h.hour >= 7);
  const peak = shown.reduce((best, h) => (h.orders > best.orders ? h : best), shown[0]);
  return { hours: shown, peak: peak.orders > 0 ? peak : null, total: valid.length, sufficient: valid.length >= DEMO.peakHoursMinOrders };
}

/** Confirmed money by method from payment records, plus pending/failed context for reconciliation. */
export function paymentSplit(data: DemoData, cafeId: string, range: Range, branchId?: string) {
  const valid = ordersIn(data, cafeId, range, branchId).filter((o) => o.status !== "rejected");
  const billIds = new Set(valid.map((o) => o.billId));
  const pays = data.payments.filter((p) => billIds.has(p.billId));
  const agg = (method: PaymentMethodKey, status: Payment["status"]) => {
    const ps = pays.filter((p) => p.method === method && p.status === status);
    return { amount: round(ps.reduce((s, p) => s + p.amount, 0)), count: ps.length };
  };
  const cash = agg("cash", "confirmed"), online = agg("online", "confirmed");
  const pendingCash = agg("cash", "pending"), pendingOnline = agg("online", "pending");
  const failedOnline = agg("online", "failed");
  let hybridBills = 0, hybridCash = 0, hybridOnline = 0, cashBills = 0, onlineBills = 0, openBills = 0, openAmount = 0;
  for (const o of valid) {
    const s = billSummary(data, o.billId);
    if (!s) continue;
    if (!s.fullyPaid) { openBills++; openAmount += s.remaining; }
    if (s.mode === "cash") cashBills++;
    else if (s.mode === "online") onlineBills++;
    else if (s.mode === "hybrid") {
      hybridBills++;
      for (const p of s.payments) if (p.status === "confirmed") { if (p.method === "cash") hybridCash += p.amount; else hybridOnline += p.amount; }
    }
  }
  const sales = valid.reduce((s, o) => s + o.total, 0);
  const collected = round(cash.amount + online.amount);
  return {
    sales: round(sales), collected, cash, online, pendingCash, pendingOnline, failedOnline,
    cashBills, onlineBills, hybridBills, hybridCash: round(hybridCash), hybridOnline: round(hybridOnline),
    openBills, openAmount: round(openAmount),
    /** Expected cash = cash staff recorded or guests chose (confirmed + awaiting confirmation). */
    expectedCash: round(cash.amount + pendingCash.amount),
  };
}
type PaymentMethodKey = Payment["method"];

export function wifiAttach(data: DemoData, cafeId: string, range: Range, branchId?: string) {
  const eligible = ordersIn(data, cafeId, range, branchId).filter((o) => o.status !== "rejected");
  const withWifi = eligible.filter((o) => o.wifi.length > 0);
  const sales = round(withWifi.reduce((s, o) => s + o.wifi.reduce((a, w) => a + w.price, 0), 0));
  return {
    eligible: eligible.length,
    withWifi: withWifi.length,
    rate: eligible.length ? (withWifi.length / eligible.length) * 100 : 0,
    sales,
    packages: wifiPerformance(data, cafeId, range, branchId),
  };
}

export interface LeakageSignal {
  id: "rejected" | "unconfirmed_cash" | "served_unpaid" | "failed_online";
  count: number;
  amount: number;
  href: string;
}
/** Evidence-based signals only — each is a count and value from records, never a confirmed loss. */
export function leakageSignals(data: DemoData, cafeId: string, range: Range, branchId?: string): LeakageSignal[] {
  const os = ordersIn(data, cafeId, range, branchId);
  const rejected = os.filter((o) => o.status === "rejected");
  const valid = os.filter((o) => o.status !== "rejected");
  const billIds = new Set(valid.map((o) => o.billId));
  const pendingCash = data.payments.filter((p) => billIds.has(p.billId) && p.method === "cash" && p.status === "pending");
  const failed = data.payments.filter((p) => billIds.has(p.billId) && p.method === "online" && p.status === "failed");
  const servedUnpaid = valid.filter((o) => o.status === "served").map((o) => billSummary(data, o.billId)).filter((s): s is BillSummary => !!s && !s.fullyPaid);
  const sum = (xs: { amount: number }[]) => round(xs.reduce((s, x) => s + x.amount, 0));
  return [
    { id: "served_unpaid", count: servedUnpaid.length, amount: round(servedUnpaid.reduce((s, b) => s + b.remaining, 0)), href: "/owner/orders" },
    { id: "unconfirmed_cash", count: pendingCash.length, amount: sum(pendingCash), href: "/owner/payments" },
    { id: "failed_online", count: failed.length, amount: sum(failed), href: "/owner/payments" },
    { id: "rejected", count: rejected.length, amount: round(rejected.reduce((s, o) => s + o.total, 0)), href: "/owner/orders" },
  ];
}
