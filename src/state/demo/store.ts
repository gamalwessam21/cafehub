import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { buildSeed, DATA_VERSION, MAIN_CAFE, type DemoData } from "./seed";
import type {
  AppNotification, AuditEvent, Localized, OnboardingRequest, Order, OrderItem, Payment, PaymentMethod,
  PrintJob, Product, Role, Station, StockMovement, WifiLine,
} from "./types-ext";
import { DEFAULT_CAFE_SETTINGS, DEMO, planPrice } from "./config";
import { DAY, iso, randomCode, uid, ymd } from "./util";
import { attendanceToken, billSummary } from "./selectors";

export interface Session {
  role: Role;
  cafeId: string;
  branchId: string;
  staffId: string | null;
  /** onboarding request the current visitor created (applicant view) */
  applicantRequestId: string | null;
  deviceId: string;
  stationFilter: "all" | Station;
  ownerBranchFilter: "all" | string;
}

const defaultSession = (): Session => ({
  role: "owner",
  cafeId: MAIN_CAFE,
  branchId: "br_zamalek",
  staffId: null,
  applicantRequestId: null,
  deviceId: `dev_${Math.random().toString(36).slice(2, 10)}`,
  stationFilter: "all",
  ownerBranchFilter: "all",
});

export interface BasketLine {
  key: string;
  productId: string;
  variantId: string | null;
  addOnIds: string[];
  qty: number;
  note?: string;
}

interface State {
  data: DemoData;
  session: Session;
  /** guest basket per table */
  baskets: Record<string, { lines: BasketLine[]; wifi: string[] }>;
}

export const useDemo = create<State>()(
  persist(
    () => ({ data: buildSeed(), session: defaultSession(), baskets: {} }),
    {
      name: "cafehub-demo",
      version: DATA_VERSION,
      storage: createJSONStorage(() => ({
        getItem: (k) => localStorage.getItem(k),
        setItem: (k, v) => {
          try { localStorage.setItem(k, v); } catch { /* quota: keep session in memory */ }
        },
        removeItem: (k) => localStorage.removeItem(k),
      })),
      migrate: () => ({ data: buildSeed(), session: defaultSession(), baskets: {} }) as State,
    },
  ),
);

const get = () => useDemo.getState();
const now = () => Date.now();

function setData(fn: (d: DemoData) => Partial<DemoData>) {
  useDemo.setState((s) => ({ data: { ...s.data, ...fn(s.data) } }));
}

function actorName(): string {
  const { session, data } = get();
  if (session.role === "super_admin") return "CafeHub Admin";
  if (session.role === "owner") return data.tenants.find((t) => t.cafeId === session.cafeId)?.ownerName ?? "Owner";
  if (session.staffId) return data.staff.find((s) => s.id === session.staffId)?.name ?? "Staff";
  return "Guest";
}

function audit(scope: AuditEvent["scope"], action: Localized, target: string, scopeId?: string) {
  setData((d) => ({ audit: [{ id: uid("au"), scope, scopeId, actor: actorName(), action, target, at: iso(now()) }, ...d.audit].slice(0, 400) }));
}

function notify(n: Omit<AppNotification, "id" | "at" | "read">) {
  setData((d) => ({ notifications: [{ ...n, id: uid("n"), at: iso(now()), read: false }, ...d.notifications].slice(0, 200) }));
}

const L = (en: string, ar: string): Localized => ({ en, ar });
/** Owner notification preference (Café settings), falling back to defaults. */
const ownerPref = (cafeId: string | undefined, key: "notifyNewOrders" | "notifyPaymentIssues" | "notifyStockAlerts") => {
  const c = useDemo.getState().data.cafes.find((x) => x.id === cafeId);
  return c?.settings?.[key] ?? DEFAULT_CAFE_SETTINGS[key];
};

/* ======================================================================= */
export const demo = {
  reset() {
    const deviceId = get().session.deviceId;
    useDemo.setState({ data: buildSeed(), session: { ...defaultSession(), deviceId }, baskets: {} });
  },

  /* ---------- Session / demo switcher ---------- */
  setRole(role: Role, opts: Partial<Pick<Session, "cafeId" | "branchId" | "staffId">> = {}) {
    useDemo.setState((s) => {
      const next = { ...s.session, role, ...opts };
      const d = s.data;
      if (role === "captain" || role === "barista") {
        const cafeStaff = d.staff.filter((x) => x.cafeId === next.cafeId && x.active);
        let staff = opts.staffId ? cafeStaff.find((x) => x.id === opts.staffId) : undefined;
        if (!staff) {
          const want = role === "captain" ? ["captain", "manager", "cashier"] : ["barista", "kitchen"];
          staff = cafeStaff.find((x) => want.includes(x.role) && x.branchIds.includes(next.branchId)) ?? cafeStaff.find((x) => want.includes(x.role));
        }
        next.staffId = staff?.id ?? null;
        if (staff && !staff.branchIds.includes(next.branchId)) next.branchId = staff.branchIds[0];
        if (role === "barista" && staff?.station) next.stationFilter = staff.station;
      }
      if (!d.branches.some((b) => b.id === next.branchId && b.cafeId === next.cafeId)) {
        next.branchId = d.branches.find((b) => b.cafeId === next.cafeId)?.id ?? next.branchId;
      }
      return { session: next };
    });
  },
  patchSession(p: Partial<Session>) {
    useDemo.setState((s) => ({ session: { ...s.session, ...p } }));
  },

  /* ---------- Onboarding ---------- */
  createRequest(f: Pick<OnboardingRequest, "ownerName" | "email" | "phone" | "cafeName" | "city" | "address" | "businessType" | "expectedBranches" | "expectedTables" | "planId" | "billing">) {
    const { data } = get();
    // An owner with an active request sees its state instead of creating a duplicate.
    const existing = data.requests.find((r) => r.email.toLowerCase() === f.email.toLowerCase() && r.review !== "rejected");
    if (existing) {
      useDemo.setState((s) => ({ session: { ...s.session, applicantRequestId: existing.id } }));
      return { id: existing.id, duplicate: true };
    }
    const id = uid("req");
    const req: OnboardingRequest = {
      ...f, id, createdAt: iso(now()), payments: [], review: "awaiting_payment", provisioning: "not_started",
      provisioningStep: 0, provisioningLog: [], refundStatus: "not_applicable",
    };
    setData((d) => ({ requests: [req, ...d.requests] }));
    useDemo.setState((s) => ({ session: { ...s.session, applicantRequestId: id } }));
    return { id, duplicate: false };
  },
  updateRequestPlan(id: string, planId: string, billing: "monthly" | "yearly") {
    setData((d) => ({ requests: d.requests.map((r) => (r.id === id ? { ...r, planId, billing } : r)) }));
  },
  paySubscription(id: string, method: "card" | "wallet" | "instapay", outcome: "success" | "failure") {
    const req = get().data.requests.find((r) => r.id === id);
    if (!req) return;
    if (req.payments.some((p) => p.status === "paid")) return; // idempotent: already paid
    const payment = { id: uid("sp"), amount: planPrice(req.planId, req.billing), method, status: outcome === "success" ? ("paid" as const) : ("failed" as const), reference: `SUB-${randomCode(6)}`, at: iso(now()), period: req.billing };
    setData((d) => ({
      requests: d.requests.map((r) => (r.id === id ? { ...r, payments: [...r.payments, payment], review: outcome === "success" ? "awaiting_review" : "awaiting_payment" } : r)),
    }));
    if (outcome === "success") {
      notify({ audience: "super_admin", title: L("New paid registration", "تسجيل جديد مدفوع"), body: L(`${req.cafeName} paid and awaits review.`, `${req.cafeName} أتم الدفع وينتظر المراجعة.`), href: `/admin/requests/${id}` });
      audit("platform", L("Subscription payment received", "استلام دفعة اشتراك"), req.cafeName);
    }
  },

  /* ---------- Super admin ---------- */
  approveRequest(id: string, note?: string) {
    const req = get().data.requests.find((r) => r.id === id);
    if (!req || req.review !== "awaiting_review") return;
    setData((d) => ({ requests: d.requests.map((r) => (r.id === id ? { ...r, review: "approved", reviewedAt: iso(now()), reviewNote: note, provisioning: d.platform.autoQueueProvisioning ? "queued" : "not_started" } : r)) }));
    audit("platform", L("Approved onboarding request", "اعتماد طلب انضمام"), req.cafeName);
    notify({ audience: "applicant", scopeId: id, title: L("Your café was approved", "تم اعتماد مقهاك"), body: L("We're preparing your workspace now.", "نجهز مساحة العمل الآن.") });
  },
  rejectRequest(id: string, reason: string) {
    const req = get().data.requests.find((r) => r.id === id);
    if (!req || req.review !== "awaiting_review") return;
    setData((d) => ({ requests: d.requests.map((r) => (r.id === id ? { ...r, review: "rejected", reviewedAt: iso(now()), rejectionReason: reason, refundStatus: "pending" } : r)) }));
    audit("platform", L("Rejected onboarding request", "رفض طلب انضمام"), req.cafeName);
    notify({ audience: "applicant", scopeId: id, title: L("Registration not approved", "لم يتم اعتماد التسجيل"), body: L(reason, reason) });
  },
  queueProvisioning(id: string) {
    setData((d) => ({ requests: d.requests.map((r) => (r.id === id && r.review === "approved" && (r.provisioning === "not_started" || r.provisioning === "failed") ? { ...r, provisioning: "queued" } : r)) }));
  },
  startProvisioning(id: string) {
    setData((d) => ({ requests: d.requests.map((r) => (r.id === id && r.review === "approved" && (r.provisioning === "queued" || r.provisioning === "not_started" || r.provisioning === "failed") ? { ...r, provisioning: "running" } : r)) }));
    const r = get().data.requests.find((x) => x.id === id);
    if (r) audit("platform", L("Started tenant provisioning", "بدء تجهيز المستأجر"), r.cafeName);
  },
  setSimulateFailure(id: string, on: boolean) {
    setData((d) => ({ requests: d.requests.map((r) => (r.id === id ? { ...r, simulateFailure: on } : r)) }));
  },
  /** Advance provisioning by one step. `fail` simulates a failure at the current step; retry resumes safely. */
  tickProvisioning(id: string, fail = false) {
    const req = get().data.requests.find((r) => r.id === id);
    if (!req || req.review !== "approved" || req.provisioning !== "running") return;
    const step = req.provisioningStep;
    const total = DEMO.provisioningSteps.length;
    if (fail) {
      setData((d) => ({ requests: d.requests.map((r) => (r.id === id ? { ...r, provisioning: "failed", simulateFailure: false, provisioningLog: [...r.provisioningLog, { at: iso(now()), message: L(`Failed: ${DEMO.provisioningSteps[step].en}`, `فشل: ${DEMO.provisioningSteps[step].ar}`), ok: false }] } : r)) }));
      audit("platform", L("Provisioning failed", "فشل التجهيز"), req.cafeName);
      return;
    }
    const nextStep = step + 1;
    const done = nextStep >= total;
    let tenantId = req.tenantId;
    if (step === 0 && !tenantId) tenantId = demo._createTenant(req); // registry record is created exactly once
    setData((d) => ({
      requests: d.requests.map((r) => (r.id === id ? { ...r, tenantId, provisioningStep: nextStep, provisioning: done ? "succeeded" : "running", provisioningLog: [...r.provisioningLog, { at: iso(now()), message: DEMO.provisioningSteps[step], ok: true }] } : r)),
    }));
    if (done) {
      audit("platform", L("Provisioning succeeded", "اكتمل التجهيز"), req.cafeName);
      notify({ audience: "applicant", scopeId: id, title: L("Your CafeHub is ready", "CafeHub الخاص بك جاهز"), body: L("Sign in to start setting up your menu.", "سجّل الدخول لبدء إعداد القائمة.") });
      notify({ audience: "super_admin", title: L("Tenant ready", "المستأجر جاهز"), body: L(`${req.cafeName} environment is live.`, `بيئة ${req.cafeName} جاهزة.`), href: `/admin/tenants/${tenantId}` });
    }
  },
  _createTenant(req: OnboardingRequest): string {
    const tId = uid("ten");
    const cafeId = uid("cafe");
    const brId = uid("br");
    const slug = req.cafeName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "cafe";
    setData((d) => ({
      tenants: [{ id: tId, cafeId, requestId: req.id, name: req.cafeName, slug, ownerName: req.ownerName, email: req.email, phone: req.phone, city: req.city, planId: req.planId, billing: req.billing, status: "active", subscriptionStatus: "active", createdAt: iso(now()), renewsAt: iso(now() + (req.billing === "yearly" ? 365 : 30) * DAY), dbRef: `tenant_db_${slug}_${randomCode(4).toLowerCase()}`, payments: req.payments.filter((p) => p.status === "paid") }, ...d.tenants],
      cafes: [...d.cafes, { id: cafeId, tenantId: tId, name: L(req.cafeName, req.cafeName), tagline: L("Freshly brewed", "قهوة طازجة"), description: L("", ""), phone: req.phone, email: req.email, instagram: "", brandColor: "espresso", wifiPolicy: "free", freeWifi: { ssid: `${slug}_guest`, password: "welcome2026" }, googleReviewUrl: "", receiptFooter: L("Thank you for visiting!", "شكرًا لزيارتكم!") }],
      branches: [...d.branches, { id: brId, cafeId, name: L("Main branch", "الفرع الرئيسي"), address: L(req.address || req.city, req.address || req.city), phone: req.phone, hours: "09:00 – 23:00", status: "active", printer: { connector: "windows", status: "offline" } }],
      tables: [...d.tables, ...Array.from({ length: Math.min(6, Math.max(2, req.expectedTables)) }, (_, i) => ({ id: uid("tb"), branchId: brId, label: `T${String(i + 1).padStart(2, "0")}`, seats: 4, area: L("Indoor", "داخلي"), active: true, qrVersion: 1, qrToken: randomCode(10) }))],
      categories: [...d.categories, { id: uid("cat"), cafeId, name: L("Coffee", "قهوة"), parentId: null, sort: 1, icon: "coffee" }],
      counters: { ...d.counters, order: { ...d.counters.order, [cafeId]: 100 } },
    }));
    audit("platform", L("Created tenant registry record", "إنشاء سجل المستأجر"), req.cafeName);
    return tId;
  },
  setTenantStatus(id: string, status: "active" | "suspended") {
    const t = get().data.tenants.find((x) => x.id === id);
    setData((d) => ({ tenants: d.tenants.map((x) => (x.id === id ? { ...x, status } : x)) }));
    audit("platform", status === "suspended" ? L("Suspended tenant", "تعليق مستأجر") : L("Reactivated tenant", "إعادة تفعيل مستأجر"), t?.name ?? id);
  },
  markRefund(id: string) {
    setData((d) => ({ requests: d.requests.map((r) => (r.id === id ? { ...r, refundStatus: "completed", payments: r.payments.map((p) => (p.status === "paid" ? { ...p, status: "refunded" } : p)) } : r)) }));
    audit("platform", L("Marked refund completed (demo)", "تأكيد الاسترداد (تجريبي)"), get().data.requests.find((r) => r.id === id)?.cafeName ?? id);
  },
  retrySubscriptionPayment(tenantId: string) {
    const t = get().data.tenants.find((x) => x.id === tenantId);
    if (!t) return;
    const p = { id: uid("sp"), amount: planPrice(t.planId, t.billing), method: "card" as const, status: "paid" as const, reference: `SUB-${randomCode(6)}`, at: iso(now()), period: t.billing };
    setData((d) => ({ tenants: d.tenants.map((x) => (x.id === tenantId ? { ...x, subscriptionStatus: "active", renewsAt: iso(now() + (x.billing === "yearly" ? 365 : 30) * DAY), payments: [...x.payments, p] } : x)) }));
    audit("platform", L("Renewal payment collected (demo)", "تحصيل دفعة التجديد (تجريبي)"), t.name);
  },
  updatePlatform(p: Partial<DemoData["platform"]>) {
    setData((d) => ({ platform: { ...d.platform, ...p } }));
    audit("platform", L("Updated platform settings", "تحديث إعدادات المنصة"), "Platform");
  },

  /* ---------- Generic owner CRUD ---------- */
  upsert<K extends "branches" | "tables" | "staff" | "categories" | "products" | "wifiPackages" | "inventory">(key: K, item: DemoData[K][number], label?: Localized) {
    setData((d) => {
      const arr = d[key] as { id: string }[];
      const exists = arr.some((x) => x.id === (item as { id: string }).id);
      const next = exists ? arr.map((x) => (x.id === (item as { id: string }).id ? item : x)) : [...arr, item];
      return { [key]: next } as Partial<DemoData>;
    });
    if (label) audit("tenant", label, (item as { name?: Localized | string }).name ? String(typeof (item as { name: unknown }).name === "string" ? (item as { name: string }).name : ((item as { name: Localized }).name.en)) : "", get().session.cafeId);
  },
  remove<K extends "branches" | "tables" | "staff" | "categories" | "products" | "wifiPackages" | "inventory">(key: K, id: string, label?: Localized) {
    setData((d) => ({ [key]: (d[key] as { id: string }[]).filter((x) => x.id !== id) }) as Partial<DemoData>);
    if (label) audit("tenant", label, id, get().session.cafeId);
  },
  updateCafeSettings(id: string, patch: Partial<NonNullable<DemoData["cafes"][number]["settings"]>>) {
    setData((d) => ({ cafes: d.cafes.map((c) => (c.id === id ? { ...c, settings: { ...DEFAULT_CAFE_SETTINGS, ...c.settings, ...patch } } : c)) }));
    audit("tenant", L("Updated café settings", "تحديث إعدادات المقهى"), "Settings", id);
  },
  updateCafe(id: string, patch: Partial<DemoData["cafes"][number]>) {
    setData((d) => ({ cafes: d.cafes.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
    audit("tenant", L("Updated café profile", "تحديث ملف المقهى"), "Profile", id);
  },
  setProductPrice(productId: string, price: number) {
    const p = get().data.products.find((x) => x.id === productId);
    if (!p) return;
    setData((d) => ({ products: d.products.map((x) => (x.id === productId ? { ...x, price } : x)) }));
    audit("tenant", L("Changed price", "تغيير سعر"), `${p.name.en} ${p.price} → ${price}`, p.cafeId);
  },
  setAvailability(productId: string, branchId: string, available: boolean) {
    const p = get().data.products.find((x) => x.id === productId);
    setData((d) => ({ products: d.products.map((x) => (x.id === productId ? { ...x, availability: { ...x.availability, [branchId]: available } } : x)) }));
    const br = get().data.branches.find((b) => b.id === branchId);
    audit("tenant", available ? L("Made available in branch", "إتاحة في فرع") : L("Made unavailable in branch", "إيقاف في فرع"), `${p?.name.en} · ${br?.name.en}`, p?.cafeId);
  },
  reprintTableQr(tableId: string) {
    setData((d) => ({ tables: d.tables.map((t) => (t.id === tableId ? { ...t, qrVersion: t.qrVersion + 1, qrToken: randomCode(10) } : t)) }));
    audit("tenant", L("Reissued table QR (old QR disabled)", "إعادة إصدار QR الطاولة (تعطيل القديم)"), tableId, get().session.cafeId);
  },
  applyOcrDraft(cafeId: string, rows: { name: Localized; category: string; price: number }[]) {
    const d0 = get().data;
    const cats = [...d0.categories];
    const newProducts: Product[] = [];
    for (const r of rows) {
      let cat = cats.find((c) => c.cafeId === cafeId && (c.name.en.toLowerCase() === r.category.toLowerCase() || c.name.ar === r.category));
      if (!cat) {
        cat = { id: uid("cat"), cafeId, name: L(r.category, r.category), parentId: null, sort: cats.length + 1, icon: "coffee" };
        cats.push(cat);
      }
      newProducts.push({ id: uid("p"), cafeId, categoryId: cat.id, name: r.name, description: L("Imported from menu scan — review details.", "مستورد من مسح القائمة — راجع التفاصيل."), image: "", price: r.price, prepMinutes: 5, station: /dessert|bakery|حلو|مخبوز/i.test(r.category) ? "kitchen" : "bar", active: false, availability: {}, variants: [], addOns: [], tags: ["new"] });
    }
    setData(() => ({ categories: cats, products: [...d0.products, ...newProducts] }));
    audit("tenant", L(`Applied OCR draft (${rows.length} items, inactive until published)`, `تطبيق مسودة OCR (${rows.length} صنف، غير مفعلة حتى النشر)`), "Menu", cafeId);
    return newProducts.length;
  },

  /* ---------- Inventory ---------- */
  receiveStock(p: { itemId: string; branchId: string; qty: number; expiresAt: string | null; note?: string }) {
    const batchId = uid("bt");
    setData((d) => ({
      batches: [...d.batches, { id: batchId, itemId: p.itemId, branchId: p.branchId, code: `B-${randomCode(5)}`, qty: p.qty, receivedAt: iso(now()), expiresAt: p.expiresAt, supplierNote: p.note }],
      movements: [...d.movements, { id: uid("mv"), itemId: p.itemId, branchId: p.branchId, batchId, type: "receive", qty: p.qty, reason: p.note || "Stock received", at: iso(now()), by: actorName() }],
    }));
  },
  recordMovement(p: { itemId: string; branchId: string; type: Exclude<StockMovement["type"], "receive">; qty: number; reason: string }) {
    const signed = p.type === "adjust" ? p.qty : -Math.abs(p.qty);
    setData((d) => ({ movements: [...d.movements, { id: uid("mv"), itemId: p.itemId, branchId: p.branchId, type: p.type, qty: signed, reason: p.reason, at: iso(now()), by: actorName() }] }));
    const item = get().data.inventory.find((i) => i.id === p.itemId);
    if (item) {
      const level = get().data.movements.filter((m) => m.itemId === p.itemId && m.branchId === p.branchId).reduce((s, m) => s + m.qty, 0);
      if (level <= item.threshold && ownerPref(item.cafeId, "notifyStockAlerts")) {
        const br = get().data.branches.find((b) => b.id === p.branchId);
        notify({ audience: "owner", scopeId: item.cafeId, title: L(`Low stock: ${item.name.en}`, `مخزون منخفض: ${item.name.ar}`), body: L(`${br?.name.en}: ${Math.round(level * 100) / 100} ${item.unit} left.`, `${br?.name.ar}: متبقي ${Math.round(level * 100) / 100} ${item.unit}.`), href: "/owner/inventory" });
      }
    }
  },

  /* ---------- Guest basket ---------- */
  basketAdd(tableId: string, line: Omit<BasketLine, "key">) {
    useDemo.setState((s) => {
      const b = s.baskets[tableId] ?? { lines: [], wifi: [] };
      const key = `${line.productId}|${line.variantId}|${[...line.addOnIds].sort().join(",")}|${line.note ?? ""}`;
      const found = b.lines.find((x) => x.key === key);
      const lines = found ? b.lines.map((x) => (x.key === key ? { ...x, qty: x.qty + line.qty } : x)) : [...b.lines, { ...line, key }];
      return { baskets: { ...s.baskets, [tableId]: { ...b, lines } } };
    });
  },
  basketQty(tableId: string, key: string, qty: number) {
    useDemo.setState((s) => {
      const b = s.baskets[tableId];
      if (!b) return {};
      const lines = qty <= 0 ? b.lines.filter((x) => x.key !== key) : b.lines.map((x) => (x.key === key ? { ...x, qty } : x));
      return { baskets: { ...s.baskets, [tableId]: { ...b, lines } } };
    });
  },
  basketWifi(tableId: string, packageId: string | null) {
    useDemo.setState((s) => {
      const b = s.baskets[tableId] ?? { lines: [], wifi: [] };
      return { baskets: { ...s.baskets, [tableId]: { ...b, wifi: packageId ? [packageId] : [] } } };
    });
  },
  basketClear(tableId: string) {
    useDemo.setState((s) => ({ baskets: { ...s.baskets, [tableId]: { lines: [], wifi: [] } } }));
  },

  /* ---------- Orders (shared path for guest + captain) ---------- */
  submitOrder(p: { tableId: string; lines: BasketLine[]; wifi: string[]; source: "qr" | "captain"; customerName?: string; idempotencyKey: string }):
    | { ok: true; orderId: string }
    | { ok: false; error: Localized } {
    const { data, session } = get();
    const dupe = data.orders.find((o) => o.idempotencyKey === p.idempotencyKey);
    if (dupe) return { ok: true, orderId: dupe.id }; // duplicate-submit protection
    const table = data.tables.find((t) => t.id === p.tableId);
    if (!table || !table.active) return { ok: false, error: L("This table is not active. Please ask a staff member.", "هذه الطاولة غير مفعلة. من فضلك اطلب أحد الموظفين.") };
    const branch = data.branches.find((b) => b.id === table.branchId);
    if (!branch || branch.status !== "active") return { ok: false, error: L("This branch is not taking orders right now.", "هذا الفرع لا يستقبل طلبات الآن.") };
    if (!p.lines.length && !p.wifi.length) return { ok: false, error: L("Your basket is empty.", "السلة فارغة.") };
    if (p.source === "captain" && !p.customerName?.trim()) return { ok: false, error: L("Enter the customer's display name.", "أدخل اسم العميل.") };
    const cafe = data.cafes.find((c) => c.id === branch.cafeId)!;
    const items: OrderItem[] = [];
    for (const line of p.lines) {
      const prod = data.products.find((x) => x.id === line.productId);
      if (!prod || !prod.active || prod.availability[branch.id] === false) {
        return { ok: false, error: L(`${prod?.name.en ?? "An item"} is no longer available — please remove it.`, `${prod?.name.ar ?? "صنف"} لم يعد متاحًا — من فضلك احذفه.`) };
      }
      const v = prod.variants.find((x) => x.id === line.variantId) ?? null;
      const adds = prod.addOns.filter((a) => line.addOnIds.includes(a.id));
      items.push({ id: uid("oi"), productId: prod.id, name: prod.name, variant: v?.name ?? null, addOns: adds.map((a) => a.name), unitPrice: prod.price + (v?.priceDelta ?? 0) + adds.reduce((s, a) => s + a.price, 0), qty: line.qty, station: prod.station, prepMinutes: prod.prepMinutes, note: line.note, lineStatus: "queued" });
    }
    const wifi: WifiLine[] = [];
    if (p.wifi.length) {
      if (cafe.wifiPolicy !== "paid") return { ok: false, error: L("Paid WiFi is not offered here.", "الواي فاي المدفوع غير متاح هنا.") };
      for (const wid of p.wifi) {
        const w = data.wifiPackages.find((x) => x.id === wid && x.active);
        if (!w) return { ok: false, error: L("That WiFi package is no longer available.", "باقة الواي فاي لم تعد متاحة.") };
        wifi.push({ id: uid("wl"), packageId: w.id, name: w.name, minutes: w.minutes, price: w.price });
      }
    }
    const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0) + wifi.reduce((s, w) => s + w.price, 0);
    const number = (data.counters.order[cafe.id] ?? 100) + 1;
    const id = uid("ord");
    const billId = uid("bill");
    const at = iso(now());
    const order: Order = {
      id, number, cafeId: cafe.id, branchId: branch.id, tableId: table.id, billId, source: p.source,
      customerName: p.customerName?.trim() || null, captainId: p.source === "captain" ? session.staffId : null,
      items, wifi, subtotal, total: subtotal, status: "pending", createdAt: at, updatedAt: at,
      events: [{ status: "created", at, by: p.source === "qr" ? "guest" : actorName() }], idempotencyKey: p.idempotencyKey,
      deviceId: p.source === "qr" ? session.deviceId : undefined,
    };
    setData((d) => ({
      orders: [...d.orders, order],
      bills: [...d.bills, { id: billId, orderId: id, branchId: branch.id, tableId: table.id, total: subtotal, createdAt: at }],
      counters: { ...d.counters, order: { ...d.counters.order, [cafe.id]: number } },
    }));
    notify({ audience: "staff", scopeId: branch.id, title: L(`New order #${number}`, `طلب جديد #${number}`), body: L(`Table ${table.label} · ${items.length + wifi.length} item(s)`, `طاولة ${table.label} · ${items.length + wifi.length} صنف`) });
    if (p.source === "captain") audit("tenant", L("Placed assisted order", "إنشاء طلب لعميل"), `#${number} · ${p.customerName}`, cafe.id);
    else if (ownerPref(cafe.id, "notifyNewOrders")) notify({ audience: "owner", scopeId: cafe.id, title: L(`New guest order #${number}`, `طلب ضيف جديد #${number}`), body: L(`${branch.name.en} · table ${table.label}`, `${branch.name.ar} · طاولة ${table.label}`), href: "/owner/orders" });
    return { ok: true, orderId: id };
  },
  _setOrder(id: string, fn: (o: Order) => Order) {
    setData((d) => ({ orders: d.orders.map((o) => (o.id === id ? fn(o) : o)) }));
  },
  acceptOrder(id: string) {
    const o = get().data.orders.find((x) => x.id === id);
    if (!o || o.status !== "pending") return;
    demo._setOrder(id, (x) => ({ ...x, status: "accepted", updatedAt: iso(now()), events: [...x.events, { status: "accepted", at: iso(now()), by: actorName() }] }));
    demo._print(o.branchId, "ticket", id, `Ticket #${o.number}`);
  },
  rejectOrder(id: string, reason: string) {
    const o = get().data.orders.find((x) => x.id === id);
    if (!o || o.status !== "pending") return;
    demo._setOrder(id, (x) => ({ ...x, status: "rejected", rejectionReason: reason, updatedAt: iso(now()), events: [...x.events, { status: "rejected", at: iso(now()), by: actorName() }] }));
    setData((d) => ({ bills: d.bills.map((b) => (b.id === o.billId ? { ...b, total: 0 } : b)), payments: d.payments.map((p) => (p.billId === o.billId && p.status === "pending" ? { ...p, status: "failed" } : p)) }));
    audit("tenant", L("Rejected order", "رفض طلب"), `#${o.number} · ${reason}`, o.cafeId);
  },
  setLineStatus(orderId: string, lineId: string, lineStatus: OrderItem["lineStatus"]) {
    demo._setOrder(orderId, (o) => {
      if (o.status === "pending" || o.status === "rejected" || o.status === "served") return o;
      const items = o.items.map((i) => (i.id === lineId ? { ...i, lineStatus } : i));
      const allReady = items.every((i) => i.lineStatus === "ready");
      const anyStarted = items.some((i) => i.lineStatus !== "queued");
      const status: Order["status"] = allReady ? "ready" : anyStarted ? "preparing" : o.status;
      const events = status !== o.status ? [...o.events, { status, at: iso(now()), by: actorName() }] : o.events;
      return { ...o, items, status, events, updatedAt: iso(now()) };
    });
  },
  setStationLines(orderId: string, station: Station | "all", lineStatus: OrderItem["lineStatus"]) {
    const o = get().data.orders.find((x) => x.id === orderId);
    if (!o) return;
    for (const i of o.items) if (station === "all" || i.station === station) demo.setLineStatus(orderId, i.id, lineStatus);
  },
  markServed(id: string) {
    demo._setOrder(id, (o) => (o.status === "ready" ? { ...o, status: "served", updatedAt: iso(now()), events: [...o.events, { status: "served", at: iso(now()), by: actorName() }] } : o));
  },

  /* ---------- Payments ---------- */
  guestPay(billId: string, method: PaymentMethod, outcome: "success" | "failure" = "success") {
    const s = billSummary(get().data, billId);
    if (!s || s.remaining <= 0) return;
    const already = s.payments.find((p) => p.status === "pending" && p.method === method && p.initiatedBy === "guest");
    if (already) return already.id;
    const amount = Math.max(0, s.remaining - s.pending);
    if (amount <= 0) return;
    const pay: Payment = { id: uid("pay"), billId, method, amount, status: "pending", createdAt: iso(now()), reference: method === "online" ? `OL-${randomCode(6)}` : `C-${randomCode(5)}`, initiatedBy: "guest" };
    setData((d) => ({ payments: [...d.payments, pay] }));
    if (method === "online") {
      setTimeout(() => (outcome === "success" ? demo.confirmPayment(pay.id, "Online gateway (demo)") : demo.failPayment(pay.id)), DEMO.onlinePaymentDelayMs);
    } else {
      const bill = get().data.bills.find((b) => b.id === billId);
      if (bill) notify({ audience: "staff", scopeId: bill.branchId, title: L("Cash payment requested", "طلب دفع نقدي"), body: L("A guest is waiting to pay cash.", "ضيف في انتظار الدفع نقدًا.") });
    }
    return pay.id;
  },
  staffRecordPayment(billId: string, method: PaymentMethod, amount: number) {
    const s = billSummary(get().data, billId);
    if (!s || amount <= 0) return { ok: false as const };
    const capped = Math.min(amount, s.remaining);
    const pay: Payment = { id: uid("pay"), billId, method, amount: capped, status: method === "cash" ? "confirmed" : "pending", createdAt: iso(now()), confirmedAt: method === "cash" ? iso(now()) : undefined, confirmedBy: method === "cash" ? actorName() : undefined, reference: method === "online" ? `OL-${randomCode(6)}` : `C-${randomCode(5)}`, initiatedBy: "staff" };
    setData((d) => ({ payments: [...d.payments, pay] }));
    if (method === "online") setTimeout(() => demo.confirmPayment(pay.id, "Online gateway (demo)"), DEMO.onlinePaymentDelayMs);
    else demo._afterPayment(billId);
    return { ok: true as const, amount: capped };
  },
  confirmPayment(paymentId: string, by?: string) {
    const p = get().data.payments.find((x) => x.id === paymentId);
    if (!p || p.status !== "pending") return; // never double-count
    setData((d) => ({ payments: d.payments.map((x) => (x.id === paymentId ? { ...x, status: "confirmed", confirmedAt: iso(now()), confirmedBy: by ?? actorName() } : x)) }));
    demo._afterPayment(p.billId);
  },
  failPayment(paymentId: string) {
    setData((d) => ({ payments: d.payments.map((x) => (x.id === paymentId && x.status === "pending" ? { ...x, status: "failed" } : x)) }));
    const pay = get().data.payments.find((x) => x.id === paymentId);
    const order = pay && get().data.orders.find((o) => o.billId === pay.billId);
    if (pay?.status === "failed" && order && ownerPref(order.cafeId, "notifyPaymentIssues")) {
      notify({ audience: "owner", scopeId: order.cafeId, title: L(`Payment failed on order #${order.number}`, `فشل الدفع للطلب #${order.number}`), body: L(`${pay.method === "online" ? "Online" : "Cash"} payment of EGP ${pay.amount} did not go through.`, `دفعة ${pay.method === "online" ? "أونلاين" : "نقدية"} بقيمة ${pay.amount} ج.م لم تكتمل.`), href: "/owner/payments" });
    }
  },
  _afterPayment(billId: string) {
    const d = get().data;
    const s = billSummary(d, billId);
    if (!s || !s.fullyPaid || s.bill.receiptId) return; // receipt only once
    const no = d.counters.receipt + 1;
    const rid = uid("rcp");
    const order = d.orders.find((o) => o.billId === billId)!;
    const tokens = order.wifi
      .filter((w) => !d.wifiTokens.some((t) => t.wifiLineId === w.id)) // one token per purchase, retry-safe
      .map((w) => ({ id: uid("wt"), code: randomCode(8), orderId: order.id, billId, wifiLineId: w.id, minutes: w.minutes, status: "issued" as const, issuedAt: iso(now()) }));
    setData((dd) => ({
      receipts: [...dd.receipts, { id: rid, number: `R-${no}`, billId, issuedAt: iso(now()) }],
      bills: dd.bills.map((b) => (b.id === billId ? { ...b, receiptId: rid } : b)),
      wifiTokens: [...dd.wifiTokens, ...tokens],
      counters: { ...dd.counters, receipt: no },
    }));
    const cafe = get().data.cafes.find((c) => c.id === order.cafeId);
    if (cafe?.settings?.autoPrintReceipts !== false) demo._print(order.branchId, "receipt", rid, `Receipt R-${no}`);
  },
  _print(branchId: string, kind: PrintJob["kind"], refId: string, label: string) {
    const br = get().data.branches.find((b) => b.id === branchId);
    const job: PrintJob = { id: uid("pj"), branchId, kind, refId, label, status: "queued", at: iso(now()) };
    setData((d) => ({ printJobs: [job, ...d.printJobs].slice(0, 150) }));
    setTimeout(() => {
      setData((d) => ({ printJobs: d.printJobs.map((j) => (j.id === job.id ? { ...j, status: br?.printer.status === "online" ? "printed" : "failed" } : j)) }));
    }, 1200);
  },
  /** Resolves simulated jobs left pending after a reload (their timers no longer exist). */
  settleStaleSimulations(at: number) {
    const d = get().data;
    const stalePrint = d.printJobs.filter((j) => j.status === "queued" && at - new Date(j.at).getTime() > 3000);
    if (stalePrint.length) {
      setData((dd) => ({ printJobs: dd.printJobs.map((j) => {
        if (!stalePrint.some((x) => x.id === j.id)) return j;
        const br = dd.branches.find((b) => b.id === j.branchId);
        return { ...j, status: br?.printer.status === "online" ? "printed" : "failed" };
      }) }));
    }
    for (const p of d.payments.filter((x) => x.method === "online" && x.status === "pending" && at - new Date(x.createdAt).getTime() > DEMO.onlinePaymentDelayMs * 3)) {
      demo.confirmPayment(p.id, "Online gateway (demo)");
    }
  },
  retryPrint(jobId: string) {
    const j = get().data.printJobs.find((x) => x.id === jobId);
    if (!j) return;
    setData((d) => ({ printJobs: d.printJobs.map((x) => (x.id === jobId ? { ...x, status: "queued" } : x)) }));
    const br = get().data.branches.find((b) => b.id === j.branchId);
    setTimeout(() => setData((d) => ({ printJobs: d.printJobs.map((x) => (x.id === jobId ? { ...x, status: br?.printer.status === "online" ? "printed" : "failed" } : x)) })), 1000);
  },
  reprint(kind: PrintJob["kind"], refId: string, branchId: string, label: string) {
    demo._print(branchId, kind, refId, label);
  },
  setPrinter(branchId: string, status: "online" | "offline") {
    setData((d) => ({ branches: d.branches.map((b) => (b.id === branchId ? { ...b, printer: { ...b.printer, status } } : b)) }));
  },
  activateToken(tokenId: string) {
    setData((d) => ({ wifiTokens: d.wifiTokens.map((t) => (t.id === tokenId && t.status === "issued" ? { ...t, status: "active" } : t)) }));
  },

  /* ---------- Attendance ---------- */
  checkIn(staffId: string, branchId: string, token: string): { ok: boolean; error?: Localized } {
    if (token !== attendanceToken(branchId)) return { ok: false, error: L("This QR is not valid for today or this branch.", "رمز QR غير صالح لليوم أو لهذا الفرع.") };
    const d = get().data;
    const today = ymd(now());
    if (d.attendance.some((a) => a.staffId === staffId && a.date === today && !a.checkOut)) return { ok: false, error: L("You're already checked in.", "أنت مسجل حضور بالفعل.") };
    setData((dd) => ({ attendance: [...dd.attendance, { id: uid("att"), staffId, branchId, date: today, checkIn: iso(now()) }] }));
    return { ok: true };
  },
  checkOut(staffId: string, token: string, branchId: string): { ok: boolean; error?: Localized } {
    if (token !== attendanceToken(branchId)) return { ok: false, error: L("This QR is not valid for today or this branch.", "رمز QR غير صالح لليوم أو لهذا الفرع.") };
    const today = ymd(now());
    const rec = get().data.attendance.find((a) => a.staffId === staffId && a.date === today && !a.checkOut);
    if (!rec) return { ok: false, error: L("You haven't checked in today.", "لم تسجل حضورك اليوم.") };
    setData((d) => ({ attendance: d.attendance.map((a) => (a.id === rec.id ? { ...a, checkOut: iso(now()) } : a)) }));
    return { ok: true };
  },

  /* ---------- Notifications ---------- */
  markRead(id: string) {
    setData((d) => ({ notifications: d.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) }));
  },
  markAllRead(audience: AppNotification["audience"], scopeId?: string) {
    setData((d) => ({ notifications: d.notifications.map((n) => (n.audience === audience && (!scopeId || n.scopeId === scopeId) ? { ...n, read: true } : n)) }));
  },
};

export type Demo = typeof demo;
