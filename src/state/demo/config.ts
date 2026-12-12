/**
 * DEMO CONFIGURATION — every value here is a prototype assumption,
 * NOT an approved CafeHub business decision (see PRD TBD register).
 * Change values here; screens read from this module.
 */
import type { Localized } from "@/i18n";
import type { Plan, StaffRole } from "./types";

const l = (en: string, ar: string): Localized => ({ en, ar });

export const DEMO = {
  currency: "EGP",
  /** Plans are placeholders for TBD-01; no branch/table quotas are enforced. */
  plans: [
    {
      id: "plan_essential",
      name: l("Essential", "أساسي"),
      tagline: l("For a single café getting started", "لكافيه واحد لسه بيبدأ"),
      monthlyPrice: 950,
      entitlements: [
        l("QR table ordering", "الطلب بالـQR من الترابيزة"),
        l("Menu, variants & add-ons", "المنيو والأحجام والإضافات"),
        l("Order feed & staff stations", "متابعة الطلبات وأماكن التحضير"),
        l("Cash, Online & Hybrid bills", "فواتير كاش وأونلاين أو الاتنين"),
        l("Operational inventory & alerts", "المخزن والتنبيهات"),
      ],
    },
    {
      id: "plan_growth",
      name: l("Growth", "نمو"),
      tagline: l("For busy cafés with paid WiFi", "للكافيهات الزحمة واللي عايزة واي فاي مدفوع"),
      monthlyPrice: 1850,
      popular: true,
      entitlements: [
        l("Everything in Essential", "كل اللي في الأساسي"),
        l("Paid WiFi packages & tokens", "باقات واي فاي مدفوعة بأكواد"),
        l("Sales, order & product reports", "تقارير المبيعات والطلبات والمنتجات"),
        l("Staff attendance QR", "حضور الموظفين بالـQR"),
        l("AI business insight cards", "نصايح ذكية لشغلك"),
      ],
    },
    {
      id: "plan_pro",
      name: l("Pro", "احترافي"),
      tagline: l("For multi-branch café groups", "للكافيهات اللي ليها كذا فرع"),
      monthlyPrice: 3400,
      entitlements: [
        l("Everything in Growth", "كل اللي في النمو"),
        l("Branch comparison analytics", "مقارنة شغل الفروع"),
        l("OCR menu import", "تنزيل المنيو من صورة"),
        l("AI product discovery for guests", "مساعد يقترح على الزبون يطلب إيه"),
        l("Priority onboarding support", "دعم سريع وانت بتبدأ"),
      ],
    },
  ] satisfies Plan[],
  /** Yearly billing discount (demo). */
  yearlyDiscount: 0.2,
  /** Subscription checkout simulation outcomes the presenter can choose. */
  subscriptionMethods: [
    { id: "card", label: l("Bank card", "بطاقة بنكية") },
    { id: "wallet", label: l("Mobile wallet", "محفظة إلكترونية") },
    { id: "instapay", label: l("InstaPay", "إنستاباي") },
  ] as const,
  provisioningSteps: [
    l("Creating tenant registry record", "إنشاء سجل المستأجر"),
    l("Creating isolated tenant database", "إنشاء قاعدة بيانات مستقلة"),
    l("Applying migrations", "تطبيق ترحيلات قاعدة البيانات"),
    l("Seeding default roles & settings", "إضافة الأدوار والإعدادات الافتراضية"),
    l("Running health check", "فحص الجاهزية"),
  ],
  provisioningStepMs: 1100,
  rejectionReasons: [
    l("Business information could not be verified", "تعذر التحقق من بيانات النشاط"),
    l("Duplicate registration for an existing café", "تسجيل مكرر لمقهى موجود"),
    l("Outside the supported service area", "خارج نطاق الخدمة الحالي"),
  ],
  refundNote: l(
    "Refund policy is TBD — the demo marks the refund as pending.",
    "سياسة الاسترداد لم تُحدد بعد — العرض يضع الاسترداد كقيد الانتظار.",
  ),
  /** Inventory: days before expiry that raise a near-expiry alert. */
  nearExpiryDays: 4,
  /** Below this many orders in the selected scope, the dashboard will not name a "peak hour". */
  peakHoursMinOrders: 30,
  /** Demo assumption (eligibility not finalised in the PRD): every non-rejected order is WiFi-eligible. */
  wifiEligibility: { en: "Every non-rejected order counts as eligible (demo assumption).", ar: "كل طلب غير مرفوض يُحسب مؤهلًا (افتراض تجريبي)." },
  /** Online bill payment simulation: presenter picks outcome; default success. */
  onlinePaymentDelayMs: 1600,
  /** Attendance QR rotates daily and is valid for the branch + date only. */
  attendanceQrValidity: l("Valid today only, for this branch", "صالح اليوم فقط ولهذا الفرع"),
  staffRoles: [
    { id: "manager", label: l("Branch manager", "مدير الفرع") },
    { id: "captain", label: l("Captain", "كابتن") },
    { id: "barista", label: l("Barista", "باريستا") },
    { id: "kitchen", label: l("Kitchen", "المطبخ") },
    { id: "cashier", label: l("Cashier", "كاشير") },
  ] as { id: StaffRole; label: Localized }[],
  permissionPresets: {
    manager: ["orders.view", "orders.accept", "payments.confirm_cash", "orders.assist", "inventory.record", "attendance.view"],
    captain: ["orders.view", "orders.accept", "payments.confirm_cash", "orders.assist", "wifi.lookup"],
    barista: ["station.view", "station.update", "inventory.record"],
    kitchen: ["station.view", "station.update", "inventory.record"],
    cashier: ["orders.view", "payments.confirm_cash", "payments.record"],
  } as Record<StaffRole, string[]>,
  permissionLabels: {
    "orders.view": l("View order feed", "عرض الطلبات"),
    "orders.accept": l("Accept / reject orders", "قبول / رفض الطلبات"),
    "orders.assist": l("Place assisted orders", "إنشاء طلب للعميل"),
    "payments.confirm_cash": l("Confirm cash received", "تأكيد استلام النقدية"),
    "payments.record": l("Record payments", "تسجيل المدفوعات"),
    "wifi.lookup": l("Look up WiFi tokens", "البحث عن أكواد الواي فاي"),
    "station.view": l("View station tickets", "عرض تذاكر المحطة"),
    "station.update": l("Update preparation status", "تحديث حالة التحضير"),
    "inventory.record": l("Record waste / consumption", "تسجيل الهدر / الاستهلاك"),
    "attendance.view": l("View team attendance", "عرض حضور الفريق"),
  } as Record<string, Localized>,
  /** Simulated OCR extraction result for the demo upload. */
  ocrSample: [
    { name: l("Hazelnut Latte", "لاتيه بالبندق"), category: "Hot Coffee", price: 95, confidence: 0.96 },
    { name: l("Caramel Macchiato", "كراميل ماكياتو"), category: "Hot Coffee", price: 105, confidence: 0.93 },
    { name: l("Iced Mocha", "آيس موكا"), category: "Cold Drinks", price: 110, confidence: 0.88 },
    { name: l("Hibiscus Cooler", "كركديه مثلج"), category: "Cold Drinks", price: 65, confidence: 0.71 },
    { name: l("Basbousa Slice", "قطعة بسبوسة"), category: "Desserts", price: 55, confidence: 0.84 },
    { name: l("Halloumi Croissant", "كرواسون حلوم"), category: "Bakery", price: 85, confidence: 0.62 },
  ],
  /** Guest AI discovery: bounded intents mapped to product tags. */
  discoveryPrompts: [
    { id: "cold", label: l("Something cold", "مشروب بارد"), tags: ["cold"] },
    { id: "sweet", label: l("Something sweet", "حاجة حلوة"), tags: ["sweet"] },
    { id: "nocaf", label: l("No caffeine", "بدون كافيين"), tags: ["caffeine_free"] },
    { id: "popular", label: l("Most popular", "الأكثر طلبًا"), tags: ["popular"] },
  ],
  orderRejectionReasons: [
    l("Item just ran out", "نفد الصنف حالًا"),
    l("Kitchen is closing", "المطبخ على وشك الإغلاق"),
    l("Duplicate order", "طلب مكرر"),
  ],
};

export function planPrice(planId: string, billing: "monthly" | "yearly") {
  const plan = DEMO.plans.find((p) => p.id === planId) ?? DEMO.plans[0];
  return billing === "yearly"
    ? Math.round(plan.monthlyPrice * 12 * (1 - DEMO.yearlyDiscount))
    : plan.monthlyPrice;
}

export const DEFAULT_CAFE_SETTINGS = {
  autoPrintReceipts: true,
  guestMenuLanguage: "ar" as "ar" | "en",
  notifyNewOrders: true,
  notifyPaymentIssues: true,
  notifyStockAlerts: true,
  dailySummaryEmail: false,
};
