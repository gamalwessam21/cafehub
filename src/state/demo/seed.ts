import type {
  AppNotification, AttendanceRecord, AuditEvent, Bill, Branch, Cafe, Category, InventoryItem,
  OnboardingRequest, Order, OrderItem, Payment, PrintJob, Product, Receipt, StaffMember, StockBatch,
  StockMovement, Table, Tenant, WifiLine, WifiPackage, WifiToken,
} from "./types";
import { DAY, iso, mulberry32, randomCode, startOfDay, ymd } from "./util";
import { DEMO, planPrice } from "./config";

const l = (en: string, ar: string) => ({ en, ar });

export interface PlatformSettings {
  platformName: string;
  supportEmail: string;
  autoQueueProvisioning: boolean;
  maintenanceBanner: boolean;
}

export interface DemoData {
  version: number;
  seededAt: string;
  requests: OnboardingRequest[];
  tenants: Tenant[];
  cafes: Cafe[];
  branches: Branch[];
  tables: Table[];
  staff: StaffMember[];
  categories: Category[];
  products: Product[];
  wifiPackages: WifiPackage[];
  orders: Order[];
  bills: Bill[];
  payments: Payment[];
  receipts: Receipt[];
  wifiTokens: WifiToken[];
  printJobs: PrintJob[];
  inventory: InventoryItem[];
  batches: StockBatch[];
  movements: StockMovement[];
  attendance: AttendanceRecord[];
  notifications: AppNotification[];
  audit: AuditEvent[];
  counters: { order: Record<string, number>; receipt: number };
  platform: PlatformSettings;
}

export const DATA_VERSION = 3;
export const MAIN_CAFE = "cafe_rawaq";

export function buildSeed(now = Date.now()): DemoData {
  const rnd = mulberry32(20261114);
  const pick = <T,>(arr: T[]) => arr[Math.floor(rnd() * arr.length)];
  const today0 = startOfDay(now);

  /* ---------------- Platform ---------------- */
  const tenants: Tenant[] = [
    {
      id: "ten_rawaq", cafeId: MAIN_CAFE, requestId: "req_rawaq", name: "Rawaq Café", slug: "rawaq",
      ownerName: "Karim Mansour", email: "karim@rawaq.cafe", phone: "+20 100 123 4567", city: "Cairo",
      planId: "plan_pro", billing: "yearly", status: "active", subscriptionStatus: "active",
      createdAt: iso(now - 210 * DAY), renewsAt: iso(now + 155 * DAY), dbRef: "tenant_db_rawaq_01",
      payments: [
        { id: "sp_r1", amount: planPrice("plan_pro", "yearly"), method: "card", status: "paid", reference: "SUB-48213", at: iso(now - 210 * DAY), period: "yearly" },
      ],
    },
    {
      id: "ten_beit", cafeId: "cafe_beit", requestId: "req_beit", name: "Beit El Bon", slug: "beit-el-bon",
      ownerName: "Hana Fouad", email: "hana@beitelbon.com", phone: "+20 122 555 0198", city: "Alexandria",
      planId: "plan_growth", billing: "monthly", status: "active", subscriptionStatus: "active",
      createdAt: iso(now - 64 * DAY), renewsAt: iso(now + 26 * DAY), dbRef: "tenant_db_beit_01",
      payments: [
        { id: "sp_b1", amount: planPrice("plan_growth", "monthly"), method: "wallet", status: "paid", reference: "SUB-51022", at: iso(now - 64 * DAY), period: "monthly" },
        { id: "sp_b2", amount: planPrice("plan_growth", "monthly"), method: "wallet", status: "paid", reference: "SUB-53340", at: iso(now - 34 * DAY), period: "monthly" },
        { id: "sp_b3", amount: planPrice("plan_growth", "monthly"), method: "wallet", status: "paid", reference: "SUB-55871", at: iso(now - 4 * DAY), period: "monthly" },
      ],
    },
    {
      id: "ten_kahwa", cafeId: "cafe_kahwa", name: "Kahwa Lab", slug: "kahwa-lab",
      ownerName: "Tarek Gamal", email: "tarek@kahwalab.co", phone: "+20 111 870 2231", city: "Mansoura",
      planId: "plan_essential", billing: "monthly", status: "active", subscriptionStatus: "past_due",
      createdAt: iso(now - 120 * DAY), renewsAt: iso(now - 3 * DAY), dbRef: "tenant_db_kahwa_01",
      payments: [
        { id: "sp_k1", amount: planPrice("plan_essential", "monthly"), method: "card", status: "paid", reference: "SUB-44120", at: iso(now - 63 * DAY), period: "monthly" },
        { id: "sp_k2", amount: planPrice("plan_essential", "monthly"), method: "card", status: "paid", reference: "SUB-49981", at: iso(now - 33 * DAY), period: "monthly" },
        { id: "sp_k3", amount: planPrice("plan_essential", "monthly"), method: "card", status: "failed", reference: "SUB-56002", at: iso(now - 3 * DAY), period: "monthly" },
      ],
    },
    {
      id: "ten_sukkar", cafeId: "cafe_sukkar", name: "Sukkar Corner", slug: "sukkar-corner",
      ownerName: "Laila Ezz", email: "laila@sukkarcorner.com", phone: "+20 106 441 7720", city: "Giza",
      planId: "plan_essential", billing: "yearly", status: "suspended", subscriptionStatus: "cancelled",
      createdAt: iso(now - 300 * DAY), renewsAt: iso(now - 20 * DAY), dbRef: "tenant_db_sukkar_01",
      payments: [
        { id: "sp_s1", amount: planPrice("plan_essential", "yearly"), method: "instapay", status: "paid", reference: "SUB-30110", at: iso(now - 300 * DAY), period: "yearly" },
      ],
    },
  ];

  const mkReq = (r: Partial<OnboardingRequest> & Pick<OnboardingRequest, "id" | "ownerName" | "cafeName" | "planId">): OnboardingRequest => ({
    createdAt: iso(now - DAY), email: "", phone: "", city: "Cairo", address: "", businessType: "independent",
    expectedBranches: 1, expectedTables: 10, billing: "monthly", payments: [], review: "awaiting_review",
    provisioning: "not_started", provisioningStep: 0, provisioningLog: [], refundStatus: "not_applicable", ...r,
  });

  const requests: OnboardingRequest[] = [
    mkReq({
      id: "req_nile", ownerName: "Mohamed Ashraf", email: "mohamed@nilebrew.com", phone: "+20 127 330 9081",
      cafeName: "Nile Brew", city: "Giza", address: "26 Corniche El Nil, Agouza", businessType: "chain",
      expectedBranches: 2, expectedTables: 24, planId: "plan_growth", billing: "yearly", createdAt: iso(now - 5 * 3600_000),
      payments: [{ id: "sp_n1", amount: planPrice("plan_growth", "yearly"), method: "card", status: "paid", reference: "SUB-57110", at: iso(now - 5 * 3600_000), period: "yearly" }],
    }),
    mkReq({
      id: "req_qahwa", ownerName: "Yasmin Adel", email: "yasmin@qahwetna.com", phone: "+20 100 902 1144",
      cafeName: "Qahwetna", city: "Cairo", address: "Heliopolis, Baghdad St.", expectedTables: 12, planId: "plan_essential",
      createdAt: iso(now - 26 * 3600_000),
      payments: [{ id: "sp_q1", amount: planPrice("plan_essential", "monthly"), method: "wallet", status: "paid", reference: "SUB-56990", at: iso(now - 26 * 3600_000), period: "monthly" }],
    }),
    mkReq({
      id: "req_dokka", ownerName: "Sherif Kamal", email: "sherif@dokkan.cafe", phone: "+20 155 210 3381",
      cafeName: "Dokkan Coffee", city: "Tanta", planId: "plan_growth", createdAt: iso(now - 9 * DAY),
      payments: [{ id: "sp_d1", amount: planPrice("plan_growth", "monthly"), method: "card", status: "paid", reference: "SUB-54011", at: iso(now - 9 * DAY), period: "monthly" }],
      review: "rejected", reviewedAt: iso(now - 8 * DAY), rejectionReason: DEMO.rejectionReasons[1].en, refundStatus: "pending",
    }),
    mkReq({
      id: "req_mocha", ownerName: "Ramy Said", email: "ramy@mochaspot.com", phone: "+20 109 440 2210",
      cafeName: "Mocha Spot", city: "Hurghada", planId: "plan_essential", createdAt: iso(now - 2 * DAY),
      payments: [{ id: "sp_m1", amount: planPrice("plan_essential", "monthly"), method: "card", status: "failed", reference: "SUB-56650", at: iso(now - 2 * DAY), period: "monthly" }],
      review: "awaiting_payment",
    }),
    mkReq({
      id: "req_beit", ownerName: "Hana Fouad", email: "hana@beitelbon.com", phone: "+20 122 555 0198",
      cafeName: "Beit El Bon", city: "Alexandria", planId: "plan_growth", createdAt: iso(now - 66 * DAY),
      payments: tenants[1].payments.slice(0, 1), review: "approved", reviewedAt: iso(now - 65 * DAY),
      provisioning: "succeeded", provisioningStep: DEMO.provisioningSteps.length, tenantId: "ten_beit",
      provisioningLog: DEMO.provisioningSteps.map((m, i) => ({ at: iso(now - 65 * DAY + i * 4000), message: m, ok: true })),
    }),
    mkReq({
      id: "req_rawaq", ownerName: "Karim Mansour", email: "karim@rawaq.cafe", phone: "+20 100 123 4567",
      cafeName: "Rawaq Café", city: "Cairo", planId: "plan_pro", billing: "yearly", businessType: "chain", expectedBranches: 3,
      createdAt: iso(now - 212 * DAY), payments: tenants[0].payments, review: "approved", reviewedAt: iso(now - 211 * DAY),
      provisioning: "succeeded", provisioningStep: DEMO.provisioningSteps.length, tenantId: "ten_rawaq",
      provisioningLog: DEMO.provisioningSteps.map((m, i) => ({ at: iso(now - 211 * DAY + i * 4000), message: m, ok: true })),
    }),
  ];

  /* ---------------- Cafes ---------------- */
  const baseCafe = (id: string, tenantId: string, en: string, ar: string, policy: "free" | "paid"): Cafe => ({
    id, tenantId, name: l(en, ar), tagline: l("Specialty coffee & good company", "قهوة مختصة وصحبة حلوة"),
    description: l("A warm neighbourhood café serving specialty coffee, fresh bakes and all-day plates.", "مقهى دافئ في قلب الحي يقدم القهوة المختصة والمخبوزات الطازجة."),
    phone: "+20 2 2735 0000", email: `hello@${id.replace("cafe_", "")}.cafe`, instagram: `@${id.replace("cafe_", "")}`,
    brandColor: "espresso", wifiPolicy: policy, freeWifi: { ssid: `${en.replace(/\s/g, "")}_Guest`, password: "coffee2026" },
    googleReviewUrl: "https://g.page/r/demo-review", receiptFooter: l("Thank you for visiting!", "شكرًا لزيارتكم!"),
  });
  const cafes: Cafe[] = [
    { ...baseCafe(MAIN_CAFE, "ten_rawaq", "Rawaq Café", "رواق كافيه", "paid"), tagline: l("Specialty coffee, Cairo spirit", "قهوة مختصة بروح القاهرة"), phone: "+20 2 2736 4410", email: "hello@rawaq.cafe", instagram: "@rawaq.cafe" },
    baseCafe("cafe_beit", "ten_beit", "Beit El Bon", "بيت البن", "free"),
    baseCafe("cafe_kahwa", "ten_kahwa", "Kahwa Lab", "كهوة لاب", "free"),
    baseCafe("cafe_sukkar", "ten_sukkar", "Sukkar Corner", "ركن سكر", "free"),
  ];

  const branches: Branch[] = [
    { id: "br_zamalek", cafeId: MAIN_CAFE, name: l("Zamalek", "الزمالك"), address: l("14 Brazil St., Zamalek, Cairo", "14 شارع البرازيل، الزمالك، القاهرة"), phone: "+20 2 2736 4410", hours: "08:00 – 01:00", status: "active", printer: { connector: "windows", status: "online" } },
    { id: "br_newcairo", cafeId: MAIN_CAFE, name: l("New Cairo", "القاهرة الجديدة"), address: l("90th St., Fifth Settlement, New Cairo", "شارع التسعين، التجمع الخامس"), phone: "+20 2 2812 0099", hours: "07:30 – 02:00", status: "active", printer: { connector: "android", status: "online" } },
    { id: "br_zayed", cafeId: MAIN_CAFE, name: l("Sheikh Zayed", "الشيخ زايد"), address: l("Arkan Plaza, Sheikh Zayed City", "أركان بلازا، الشيخ زايد"), phone: "+20 2 3851 7788", hours: "09:00 – 00:00", status: "active", printer: { connector: "windows", status: "offline" } },
    { id: "br_beit_main", cafeId: "cafe_beit", name: l("Stanley", "ستانلي"), address: l("Stanley, Alexandria", "ستانلي، الإسكندرية"), phone: "+20 3 545 1100", hours: "09:00 – 00:00", status: "active", printer: { connector: "android", status: "online" } },
    { id: "br_kahwa_main", cafeId: "cafe_kahwa", name: l("University St.", "شارع الجامعة"), address: l("Mansoura", "المنصورة"), phone: "+20 50 222 1100", hours: "10:00 – 00:00", status: "active", printer: { connector: "windows", status: "online" } },
    { id: "br_sukkar_main", cafeId: "cafe_sukkar", name: l("Dokki", "الدقي"), address: l("Dokki, Giza", "الدقي، الجيزة"), phone: "+20 2 3760 0000", hours: "09:00 – 23:00", status: "inactive", printer: { connector: "windows", status: "offline" } },
  ];

  const tables: Table[] = [];
  const areas = [l("Indoor", "داخلي"), l("Terrace", "تراس"), l("Window bar", "بار الشباك")];
  const tableCounts: Record<string, number> = { br_zamalek: 10, br_newcairo: 12, br_zayed: 8, br_beit_main: 8, br_kahwa_main: 6, br_sukkar_main: 4 };
  for (const [bid, n] of Object.entries(tableCounts)) {
    for (let i = 1; i <= n; i++) {
      tables.push({
        id: `tb_${bid.replace("br_", "")}_${i}`, branchId: bid, label: `T${String(i).padStart(2, "0")}`,
        seats: [2, 2, 4, 4, 4, 6][i % 6], area: areas[i <= n * 0.6 ? 0 : i <= n * 0.9 ? 1 : 2],
        active: !(bid === "br_newcairo" && i === 12), qrVersion: 1, qrToken: randomCode(10, rnd),
      });
    }
  }

  /* ---------------- Staff ---------------- */
  const st = (id: string, name: string, role: StaffMember["role"], branchIds: string[], station: StaffMember["station"], extra: Partial<StaffMember> = {}): StaffMember => ({
    id, cafeId: MAIN_CAFE, name, role, branchIds, station, active: true,
    phone: `+20 10${Math.floor(rnd() * 9)} ${Math.floor(100 + rnd() * 899)} ${Math.floor(1000 + rnd() * 8999)}`,
    email: `${name.split(" ")[0].toLowerCase()}@rawaq.cafe`, permissions: DEMO.permissionPresets[role], joinedAt: iso(now - Math.floor(30 + rnd() * 180) * DAY), ...extra,
  });
  const staff: StaffMember[] = [
    st("stf_omar", "Omar Adel", "captain", ["br_zamalek"], null),
    st("stf_mariam", "Mariam Hassan", "barista", ["br_zamalek"], "bar"),
    st("stf_youssef", "Youssef Nabil", "kitchen", ["br_zamalek"], "kitchen"),
    st("stf_nour", "Nour El-Din Samy", "captain", ["br_newcairo"], null),
    st("stf_salma", "Salma Fathy", "barista", ["br_newcairo"], "bar"),
    st("stf_mostafa", "Mostafa Ibrahim", "kitchen", ["br_newcairo"], "kitchen"),
    st("stf_reem", "Reem Khaled", "manager", ["br_zayed", "br_zamalek"], null),
    st("stf_hady", "Hady Waleed", "cashier", ["br_zayed"], null),
    st("stf_ali", "Ali Mahmoud", "barista", ["br_zayed"], "bar", { active: false }),
  ];

  /* ---------------- Menu ---------------- */
  const categories: Category[] = [
    { id: "cat_hot", cafeId: MAIN_CAFE, name: l("Hot Coffee", "قهوة ساخنة"), parentId: null, sort: 1, icon: "coffee" },
    { id: "cat_brew", cafeId: MAIN_CAFE, name: l("Brew Bar", "البرو بار"), parentId: "cat_hot", sort: 2, icon: "flask" },
    { id: "cat_cold", cafeId: MAIN_CAFE, name: l("Cold Drinks", "مشروبات باردة"), parentId: null, sort: 3, icon: "glass" },
    { id: "cat_bakery", cafeId: MAIN_CAFE, name: l("Bakery", "مخبوزات"), parentId: null, sort: 4, icon: "croissant" },
    { id: "cat_food", cafeId: MAIN_CAFE, name: l("Sandwiches", "سندوتشات"), parentId: null, sort: 5, icon: "sandwich" },
    { id: "cat_dessert", cafeId: MAIN_CAFE, name: l("Desserts", "حلويات"), parentId: null, sort: 6, icon: "cake" },
  ];
  const sizes = [
    { id: "v_s", name: l("Small", "صغير"), priceDelta: 0 },
    { id: "v_m", name: l("Medium", "وسط"), priceDelta: 10 },
    { id: "v_l", name: l("Large", "كبير"), priceDelta: 20 },
  ];
  const milkAdds = [
    { id: "a_oat", name: l("Oat milk", "حليب الشوفان"), price: 20 },
    { id: "a_shot", name: l("Extra shot", "شوت إضافي"), price: 20 },
    { id: "a_van", name: l("Vanilla syrup", "سيرب فانيليا"), price: 15 },
    { id: "a_car", name: l("Caramel syrup", "سيرب كراميل"), price: 15 },
  ];
  const P = (p: Omit<Product, "cafeId" | "active" | "availability"> & Partial<Product>): Product => ({ cafeId: MAIN_CAFE, active: true, availability: {}, ...p });
  const products: Product[] = [
    P({ id: "p_espresso", categoryId: "cat_hot", name: l("Espresso", "إسبريسو"), description: l("Our house blend — chocolate, hazelnut and a long caramel finish.", "خلطة البيت — شوكولاتة وبندق ونهاية كراميل."), image: "espresso", price: 55, prepMinutes: 3, station: "bar", variants: [{ id: "v_single", name: l("Single", "سنجل"), priceDelta: 0 }, { id: "v_double", name: l("Double", "دبل"), priceDelta: 20 }], addOns: [], tags: [] }),
    P({ id: "p_cappuccino", categoryId: "cat_hot", name: l("Cappuccino", "كابتشينو"), description: l("Double espresso with velvety steamed milk and a thick foam cap.", "دبل إسبريسو مع حليب مبخر ورغوة كثيفة."), image: "cappuccino", price: 85, prepMinutes: 5, station: "bar", variants: sizes, addOns: milkAdds, tags: ["popular"] }),
    P({ id: "p_turkish", categoryId: "cat_hot", name: l("Turkish Coffee", "قهوة تركي"), description: l("Slow-brewed in a copper kanaka, served with water and lokum.", "محضّرة على مهل في كنكة نحاس، تُقدم مع الماء والملبن."), image: "turkish-coffee", price: 45, prepMinutes: 6, station: "bar", variants: [{ id: "v_sada", name: l("Plain", "سادة"), priceDelta: 0 }, { id: "v_mazboot", name: l("Medium sugar", "مظبوط"), priceDelta: 0 }, { id: "v_ziyada", name: l("Sweet", "زيادة"), priceDelta: 0 }, { id: "v_dbl", name: l("Double", "دوبل"), priceDelta: 20 }], addOns: [{ id: "a_mastic", name: l("Mastic", "مستكة"), price: 10 }], tags: ["popular"] }),
    P({ id: "p_matcha", categoryId: "cat_hot", name: l("Matcha Latte", "ماتشا لاتيه"), description: l("Ceremonial-grade matcha whisked with steamed milk.", "ماتشا فاخرة مخفوقة مع حليب مبخر."), image: "matcha", price: 105, prepMinutes: 5, station: "bar", variants: sizes, addOns: milkAdds.slice(0, 1).concat(milkAdds.slice(2)), tags: ["new"] }),
    P({ id: "p_v60", categoryId: "cat_brew", name: l("V60 Pour Over", "V60 بور أوفر"), description: l("Single-origin Ethiopian Yirgacheffe — floral, citrus, tea-like.", "إثيوبي يرغاتشيفي — زهري وحمضي وخفيف."), image: "v60", price: 110, prepMinutes: 8, station: "bar", variants: [], addOns: [], tags: [] }),
    P({ id: "p_spanish", categoryId: "cat_cold", name: l("Iced Spanish Latte", "آيس سبانش لاتيه"), description: l("Espresso over condensed milk and cold milk on ice.", "إسبريسو مع الحليب المكثف والحليب البارد على الثلج."), image: "iced-latte", price: 105, prepMinutes: 4, station: "bar", variants: sizes.slice(1), addOns: milkAdds, tags: ["popular", "cold", "sweet"] }),
    P({ id: "p_lemon", categoryId: "cat_cold", name: l("Mint Lemonade", "ليمون بالنعناع"), description: l("Fresh lemons, garden mint and crushed ice.", "ليمون طازج ونعناع وثلج مجروش."), image: "mint-lemonade", price: 65, prepMinutes: 3, station: "bar", variants: [], addOns: [{ id: "a_sugarfree", name: l("Sugar-free", "بدون سكر"), price: 0 }], tags: ["cold", "caffeine_free"] }),
    P({ id: "p_karkadeh", categoryId: "cat_cold", name: l("Iced Karkadeh", "كركديه مثلج"), description: l("Aswan hibiscus, chilled and lightly sweetened.", "كركديه أسواني مثلج ومحلى خفيفًا."), image: "hibiscus", price: 50, prepMinutes: 2, station: "bar", variants: [], addOns: [], tags: ["cold", "caffeine_free"] }),
    P({ id: "p_croissant", categoryId: "cat_bakery", name: l("Butter Croissant", "كرواسون زبدة"), description: l("Laminated with French butter, baked every morning.", "بالزبدة الفرنسية، يُخبز كل صباح."), image: "croissant", price: 60, prepMinutes: 4, station: "kitchen", variants: [], addOns: [{ id: "a_cheese", name: l("Add cheese", "إضافة جبنة"), price: 15 }, { id: "a_warm", name: l("Warmed", "دافئ"), price: 0 }], tags: ["popular"] }),
    P({ id: "p_club", categoryId: "cat_food", name: l("Chicken Club", "كلوب تشيكن"), description: l("Grilled chicken, turkey bacon, cheddar, lettuce and tomato.", "دجاج مشوي وبيكون تركي وشيدر وخس وطماطم."), image: "club-sandwich", price: 145, prepMinutes: 12, station: "kitchen", variants: [], addOns: [{ id: "a_fries", name: l("Side fries", "بطاطس جانبية"), price: 35 }], tags: [] }),
    P({ id: "p_cheesecake", categoryId: "cat_dessert", name: l("NY Cheesecake", "تشيز كيك نيويورك"), description: l("Baked cheesecake with mixed berry compote.", "تشيز كيك مخبوز مع صوص التوت."), image: "cheesecake", price: 95, prepMinutes: 3, station: "kitchen", variants: [], addOns: [], tags: ["sweet"] }),
    P({ id: "p_molten", categoryId: "cat_dessert", name: l("Molten Cake", "مولتن كيك"), description: l("Warm dark chocolate cake with a liquid centre and vanilla ice cream.", "كيك شوكولاتة دافئ بقلب سائل مع آيس كريم فانيليا."), image: "molten-cake", price: 110, prepMinutes: 10, station: "kitchen", variants: [], addOns: [{ id: "a_scoop", name: l("Extra scoop", "بولة إضافية"), price: 25 }], tags: ["sweet", "popular"], availability: { br_zayed: false } }),
  ];
  // A small starter menu for Beit El Bon so its guest menu is not empty
  products.push(
    { ...products[1], id: "p_beit_capp", cafeId: "cafe_beit", categoryId: "cat_beit_hot", availability: {} },
    { ...products[8], id: "p_beit_crois", cafeId: "cafe_beit", categoryId: "cat_beit_bake", availability: {} },
  );
  categories.push(
    { id: "cat_beit_hot", cafeId: "cafe_beit", name: l("Coffee", "قهوة"), parentId: null, sort: 1, icon: "coffee" },
    { id: "cat_beit_bake", cafeId: "cafe_beit", name: l("Bakery", "مخبوزات"), parentId: null, sort: 2, icon: "croissant" },
  );

  const wifiPackages: WifiPackage[] = [
    { id: "wf_1h", cafeId: MAIN_CAFE, name: l("1 hour", "ساعة"), minutes: 60, price: 25, active: true },
    { id: "wf_3h", cafeId: MAIN_CAFE, name: l("3 hours", "3 ساعات"), minutes: 180, price: 60, active: true },
    { id: "wf_day", cafeId: MAIN_CAFE, name: l("Work day (8h)", "يوم عمل (8 ساعات)"), minutes: 480, price: 120, active: true },
    { id: "wf_beit", cafeId: "cafe_beit", name: l("2 hours", "ساعتين"), minutes: 120, price: 40, active: false },
  ];

  /* ---------------- Orders history ---------------- */
  const orders: Order[] = [];
  const bills: Bill[] = [];
  const payments: Payment[] = [];
  const receipts: Receipt[] = [];
  const wifiTokens: WifiToken[] = [];
  const printJobs: PrintJob[] = [];
  let orderNo = 1000;
  let receiptNo = 5000;
  const mainProducts = products.filter((p) => p.cafeId === MAIN_CAFE);
  const weights: Record<string, number> = { p_cappuccino: 6, p_spanish: 6, p_turkish: 4, p_croissant: 5, p_espresso: 3, p_lemon: 3, p_matcha: 2, p_v60: 1.5, p_karkadeh: 2, p_club: 2.5, p_cheesecake: 2, p_molten: 3 };
  const wsum = Object.values(weights).reduce((a, b) => a + b, 0);
  const weightedProduct = () => {
    let r = rnd() * wsum;
    for (const p of mainProducts) { r -= weights[p.id] ?? 1; if (r <= 0) return p; }
    return mainProducts[0];
  };
  const branchFactor: Record<string, number> = { br_zamalek: 1, br_newcairo: 1.35, br_zayed: 0.7 };
  const captains: Record<string, string> = { br_zamalek: "stf_omar", br_newcairo: "stf_nour", br_zayed: "stf_reem" };
  const customerNames = ["Ahmed", "Sara", "Mona", "Khaled", "Nada", "Hossam", "Farida", "Ziad", "Dina", "Amr"];

  const makeItems = (count: number): OrderItem[] =>
    Array.from({ length: count }, (_, i) => {
      const p = weightedProduct();
      const v = p.variants.length ? pick(p.variants) : null;
      const adds = p.addOns.length && rnd() < 0.3 ? [pick(p.addOns)] : [];
      return {
        id: `oi_${orderNo}_${i}`, productId: p.id, name: p.name, variant: v?.name ?? null, addOns: adds.map((a) => a.name),
        unitPrice: p.price + (v?.priceDelta ?? 0) + adds.reduce((s, a) => s + a.price, 0), qty: rnd() < 0.18 ? 2 : 1,
        station: p.station, prepMinutes: p.prepMinutes, lineStatus: "ready" as const,
      };
    });

  for (let d = 30; d >= 0; d--) {
    const dayStart = today0 - d * DAY;
    const weekday = new Date(dayStart).getDay();
    const weekend = weekday === 5 || weekday === 4; // Thu/Fri busier in Egypt
    for (const bid of Object.keys(branchFactor)) {
      const base = (weekend ? 12 : 8) * branchFactor[bid] * (0.85 + rnd() * 0.3) * (1 + (30 - d) * 0.006);
      const count = d === 0 ? Math.round(base * 0.45) : Math.round(base);
      const branchTables = tables.filter((t) => t.branchId === bid && t.active);
      for (let k = 0; k < count; k++) {
        const hour = 9 + Math.floor(rnd() * 14);
        const at = dayStart + hour * 3600_000 + Math.floor(rnd() * 3600_000);
        if (at > now - 50 * 60_000) continue;
        orderNo++;
        const items = makeItems(1 + Math.floor(rnd() * 3));
        const wifi: WifiLine[] = rnd() < 0.22 ? [(() => { const w = pick(wifiPackages.filter((x) => x.cafeId === MAIN_CAFE)); return { id: `wl_${orderNo}`, packageId: w.id, name: w.name, minutes: w.minutes, price: w.price }; })()] : [];
        const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0) + wifi.reduce((s, w) => s + w.price, 0);
        const rejected = rnd() < 0.03;
        const source = rnd() < 0.18 ? "captain" : "qr";
        const id = `ord_${orderNo}`;
        const billId = `bill_${orderNo}`;
        const table = pick(branchTables);
        orders.push({
          id, number: orderNo, cafeId: MAIN_CAFE, branchId: bid, tableId: table.id, billId, source,
          customerName: source === "captain" ? pick(customerNames) : null, captainId: source === "captain" ? captains[bid] : null,
          items, wifi, subtotal, total: subtotal, status: rejected ? "rejected" : "served",
          rejectionReason: rejected ? DEMO.orderRejectionReasons[0].en : undefined,
          createdAt: iso(at), updatedAt: iso(at + 25 * 60_000),
          events: [{ status: "created", at: iso(at), by: source === "qr" ? "guest" : captains[bid] }, { status: rejected ? "rejected" : "served", at: iso(at + 25 * 60_000), by: captains[bid] }],
          idempotencyKey: `seed-${orderNo}`,
        });
        bills.push({ id: billId, orderId: id, branchId: bid, tableId: table.id, total: rejected ? 0 : subtotal, createdAt: iso(at) });
        if (rejected) continue;
        const hybrid = rnd() < 0.12;
        const online = rnd() < 0.42;
        if (hybrid) {
          const part = Math.round(subtotal * 0.5);
          payments.push({ id: `pay_${orderNo}_a`, billId, method: "cash", amount: part, status: "confirmed", createdAt: iso(at + 30 * 60_000), confirmedAt: iso(at + 31 * 60_000), confirmedBy: captains[bid], reference: `C-${orderNo}`, initiatedBy: "staff" });
          payments.push({ id: `pay_${orderNo}_b`, billId, method: "online", amount: subtotal - part, status: "confirmed", createdAt: iso(at + 30 * 60_000), confirmedAt: iso(at + 30 * 60_000), reference: `OL-${randomCode(6, rnd)}`, initiatedBy: "guest" });
        } else {
          payments.push({ id: `pay_${orderNo}`, billId, method: online ? "online" : "cash", amount: subtotal, status: "confirmed", createdAt: iso(at + 30 * 60_000), confirmedAt: iso(at + 31 * 60_000), confirmedBy: online ? undefined : captains[bid], reference: online ? `OL-${randomCode(6, rnd)}` : `C-${orderNo}`, initiatedBy: online ? "guest" : "staff" });
        }
        receiptNo++;
        const rid = `rcp_${receiptNo}`;
        receipts.push({ id: rid, number: `R-${receiptNo}`, billId, issuedAt: iso(at + 31 * 60_000) });
        bills[bills.length - 1].receiptId = rid;
        for (const w of wifi) {
          wifiTokens.push({ id: `wt_${orderNo}`, code: randomCode(8, rnd), orderId: id, billId, wifiLineId: w.id, minutes: w.minutes, status: "expired", issuedAt: iso(at + 31 * 60_000) });
        }
      }
    }
  }

  /* Live orders for today's shift (different states) */
  const live = (bid: string, tableId: string, status: Order["status"], minsAgo: number, productIds: string[], opts: { wifi?: string; source?: "qr" | "captain"; name?: string; pay?: "cash_pending" | "partial" | "none" } = {}) => {
    orderNo++;
    const at = now - minsAgo * 60_000;
    const items: OrderItem[] = productIds.map((pid, i) => {
      const p = products.find((x) => x.id === pid)!;
      const v = p.variants[1] ?? p.variants[0] ?? null;
      return {
        id: `oi_${orderNo}_${i}`, productId: p.id, name: p.name, variant: v?.name ?? null, addOns: [], unitPrice: p.price + (v?.priceDelta ?? 0), qty: 1,
        station: p.station, prepMinutes: p.prepMinutes,
        lineStatus: status === "ready" || status === "served" ? "ready" : status === "preparing" ? (i === 0 ? "ready" : "preparing") : "queued",
      };
    });
    const wpk = opts.wifi ? wifiPackages.find((w) => w.id === opts.wifi)! : null;
    const wifi: WifiLine[] = wpk ? [{ id: `wl_${orderNo}`, packageId: wpk.id, name: wpk.name, minutes: wpk.minutes, price: wpk.price }] : [];
    const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0) + wifi.reduce((s, w) => s + w.price, 0);
    const id = `ord_${orderNo}`;
    const billId = `bill_${orderNo}`;
    const source = opts.source ?? "qr";
    const ev: Order["events"] = [{ status: "created", at: iso(at), by: source === "qr" ? "guest" : captains[bid] }];
    if (status !== "pending") ev.push({ status: "accepted", at: iso(at + 2 * 60_000), by: captains[bid] });
    if (status === "preparing" || status === "ready" || status === "served") ev.push({ status: "preparing", at: iso(at + 3 * 60_000), by: "stf_mariam" });
    if (status === "ready" || status === "served") ev.push({ status: "ready", at: iso(at + 9 * 60_000), by: "stf_mariam" });
    if (status === "served") ev.push({ status: "served", at: iso(at + 11 * 60_000), by: captains[bid] });
    orders.push({ id, number: orderNo, cafeId: MAIN_CAFE, branchId: bid, tableId, billId, source, customerName: opts.name ?? null, captainId: source === "captain" ? captains[bid] : null, items, wifi, subtotal, total: subtotal, status, createdAt: iso(at), updatedAt: ev[ev.length - 1].at, events: ev, idempotencyKey: `seed-${orderNo}` });
    bills.push({ id: billId, orderId: id, branchId: bid, tableId, total: subtotal, createdAt: iso(at) });
    if (opts.pay === "cash_pending") payments.push({ id: `pay_${orderNo}`, billId, method: "cash", amount: subtotal, status: "pending", createdAt: iso(now - 4 * 60_000), reference: `C-${orderNo}`, initiatedBy: "guest" });
    if (opts.pay === "partial") payments.push({ id: `pay_${orderNo}`, billId, method: "cash", amount: Math.round(subtotal / 2), status: "confirmed", createdAt: iso(now - 6 * 60_000), confirmedAt: iso(now - 6 * 60_000), confirmedBy: captains[bid], reference: `C-${orderNo}`, initiatedBy: "staff" });
  };
  live("br_zamalek", "tb_zamalek_3", "pending", 2, ["p_cappuccino", "p_croissant"], { wifi: "wf_3h" });
  live("br_zamalek", "tb_zamalek_7", "pending", 1, ["p_spanish", "p_molten"]);
  live("br_zamalek", "tb_zamalek_1", "preparing", 7, ["p_turkish", "p_club"], { source: "captain", name: "Hagg Mahmoud" });
  live("br_zamalek", "tb_zamalek_5", "ready", 14, ["p_matcha", "p_cheesecake"], { pay: "cash_pending" });
  live("br_zamalek", "tb_zamalek_9", "served", 32, ["p_cappuccino", "p_cappuccino", "p_croissant"], { pay: "partial", wifi: "wf_1h" });
  live("br_newcairo", "tb_newcairo_4", "accepted", 3, ["p_v60", "p_croissant"]);
  live("br_newcairo", "tb_newcairo_8", "preparing", 9, ["p_spanish", "p_lemon", "p_club"], { wifi: "wf_day" });
  live("br_zayed", "tb_zayed_2", "pending", 4, ["p_karkadeh", "p_cheesecake"]);

  /* ---------------- Inventory ---------------- */
  const inventory: InventoryItem[] = [
    { id: "inv_beans", cafeId: MAIN_CAFE, name: l("Espresso beans (house blend)", "بن إسبريسو (خلطة البيت)"), unit: "kg", category: l("Coffee", "قهوة"), threshold: 4, active: true },
    { id: "inv_eth", cafeId: MAIN_CAFE, name: l("Ethiopian single origin", "بن إثيوبي مختص"), unit: "kg", category: l("Coffee", "قهوة"), threshold: 1.5, active: true },
    { id: "inv_milk", cafeId: MAIN_CAFE, name: l("Full-cream milk", "حليب كامل الدسم"), unit: "L", category: l("Dairy", "ألبان"), threshold: 15, active: true },
    { id: "inv_oat", cafeId: MAIN_CAFE, name: l("Oat milk", "حليب الشوفان"), unit: "L", category: l("Dairy", "ألبان"), threshold: 5, active: true },
    { id: "inv_cond", cafeId: MAIN_CAFE, name: l("Condensed milk", "حليب مكثف"), unit: "pcs", category: l("Dairy", "ألبان"), threshold: 10, active: true },
    { id: "inv_crois", cafeId: MAIN_CAFE, name: l("Croissant dough", "عجينة كرواسون"), unit: "pcs", category: l("Bakery", "مخبوزات"), threshold: 25, active: true },
    { id: "inv_chicken", cafeId: MAIN_CAFE, name: l("Chicken breast", "صدور دجاج"), unit: "kg", category: l("Kitchen", "المطبخ"), threshold: 3, active: true },
    { id: "inv_cream", cafeId: MAIN_CAFE, name: l("Cream cheese", "جبنة كريمي"), unit: "kg", category: l("Dairy", "ألبان"), threshold: 2, active: true },
    { id: "inv_lemon", cafeId: MAIN_CAFE, name: l("Lemons", "ليمون"), unit: "kg", category: l("Produce", "خضار وفاكهة"), threshold: 3, active: true },
    { id: "inv_matcha", cafeId: MAIN_CAFE, name: l("Matcha powder", "بودرة ماتشا"), unit: "g", category: l("Tea", "شاي"), threshold: 250, active: true },
    { id: "inv_cups", cafeId: MAIN_CAFE, name: l("Paper cups 12oz", "أكواب ورقية 12 أونصة"), unit: "pcs", category: l("Packaging", "تغليف"), threshold: 200, active: true },
  ];
  const batches: StockBatch[] = [];
  const movements: StockMovement[] = [];
  const recv: Record<string, [number, number | null][]> = {
    // item -> [qty, expiryInDays|null] per branch (zamalek, newcairo, zayed)
    inv_beans: [[12, 120], [14, 120], [6, 120]],
    inv_eth: [[3, 150], [3, 150], [1, 150]],
    inv_milk: [[40, 3], [48, 5], [24, 2]],
    inv_oat: [[12, 30], [10, 30], [6, 1]],
    inv_cond: [[30, 200], [30, 200], [16, 200]],
    inv_crois: [[80, 6], [90, 6], [40, 3]],
    inv_chicken: [[10, 3], [12, 4], [5, 2]],
    inv_cream: [[6, 9], [6, 12], [3, 5]],
    inv_lemon: [[8, 7], [10, 7], [4, 6]],
    inv_matcha: [[1000, 180], [1000, 180], [500, 180]],
    inv_cups: [[1500, null], [2000, null], [800, null]],
  };
  const consumeShare: Record<string, [number, number, number]> = {
    inv_beans: [0.62, 0.55, 0.4], inv_eth: [0.5, 0.4, 0.3], inv_milk: [0.72, 0.6, 0.5], inv_oat: [0.6, 0.55, 0.8],
    inv_cond: [0.5, 0.55, 0.4], inv_crois: [0.75, 0.7, 0.7], inv_chicken: [0.75, 0.5, 0.45], inv_cream: [0.5, 0.45, 0.6],
    inv_lemon: [0.45, 0.4, 0.3], inv_matcha: [0.5, 0.45, 0.3], inv_cups: [0.9, 0.7, 0.8],
  };
  const brIds = ["br_zamalek", "br_newcairo", "br_zayed"];
  for (const item of inventory) {
    brIds.forEach((bid, bi) => {
      const [qty, exp] = recv[item.id][bi];
      const receivedAt = now - (8 + Math.floor(rnd() * 4)) * DAY;
      const bId = `bt_${item.id}_${bi}`;
      batches.push({ id: bId, itemId: item.id, branchId: bid, code: `B-${randomCode(5, rnd)}`, qty, receivedAt: iso(receivedAt), expiresAt: exp == null ? null : iso(now + exp * DAY), supplierNote: "Opening stock" });
      movements.push({ id: `mv_${bId}_r`, itemId: item.id, branchId: bid, batchId: bId, type: "receive", qty, reason: "Opening stock", at: iso(receivedAt), by: "Karim Mansour" });
      const used = qty * consumeShare[item.id][bi];
      const chunks = 4;
      for (let c = 0; c < chunks; c++) {
        movements.push({ id: `mv_${bId}_c${c}`, itemId: item.id, branchId: bid, type: "consume", qty: -Math.round((used / chunks) * 100) / 100, reason: "Daily usage", at: iso(receivedAt + (c + 1) * 1.6 * DAY), by: "Mariam Hassan" });
      }
    });
  }
  movements.push({ id: "mv_waste_1", itemId: "inv_milk", branchId: "br_zamalek", type: "waste", qty: -3, reason: "Spoiled — fridge door left open", at: iso(now - 2 * DAY), by: "Youssef Nabil" });
  movements.push({ id: "mv_adj_1", itemId: "inv_cups", branchId: "br_newcairo", type: "adjust", qty: -40, reason: "Stock count correction", at: iso(now - DAY), by: "Karim Mansour" });

  /* ---------------- Attendance ---------------- */
  const attendance: AttendanceRecord[] = [];
  for (let d = 6; d >= 1; d--) {
    for (const s of staff.filter((x) => x.active)) {
      if (rnd() < 0.12) continue;
      const day = today0 - d * DAY;
      const inAt = day + (8 + Math.floor(rnd() * 3)) * 3600_000 + Math.floor(rnd() * 40) * 60_000;
      attendance.push({ id: `att_${s.id}_${d}`, staffId: s.id, branchId: s.branchIds[0], date: ymd(day), checkIn: iso(inAt), checkOut: iso(inAt + (7.5 + rnd() * 2) * 3600_000) });
    }
  }
  for (const sid of ["stf_mariam", "stf_youssef", "stf_nour", "stf_salma"]) {
    const s = staff.find((x) => x.id === sid)!;
    attendance.push({ id: `att_${sid}_0`, staffId: sid, branchId: s.branchIds[0], date: ymd(now), checkIn: iso(today0 + 8.5 * 3600_000 + Math.floor(rnd() * 30) * 60_000) });
  }

  /* ---------------- Notifications & audit ---------------- */
  const notifications: AppNotification[] = [
    { id: "n1", audience: "super_admin", title: l("New paid registration", "تسجيل جديد مدفوع"), body: l("Nile Brew paid for Growth (yearly) and awaits review.", "نايل برو دفع باقة النمو (سنوي) وينتظر المراجعة."), at: iso(now - 5 * 3600_000), read: false, href: "/admin/requests/req_nile" },
    { id: "n2", audience: "super_admin", title: l("Renewal payment failed", "فشل دفع التجديد"), body: l("Kahwa Lab subscription is past due.", "اشتراك كهوة لاب متأخر السداد."), at: iso(now - 3 * DAY), read: false, href: "/admin/tenants/ten_kahwa" },
    { id: "n3", audience: "owner", scopeId: MAIN_CAFE, title: l("Low stock: Full-cream milk", "مخزون منخفض: حليب كامل الدسم"), body: l("Sheikh Zayed is below its threshold.", "فرع الشيخ زايد أقل من الحد الأدنى."), at: iso(now - 40 * 60_000), read: false, href: "/owner/inventory" },
    { id: "n4", audience: "owner", scopeId: MAIN_CAFE, title: l("Printer offline", "الطابعة غير متصلة"), body: l("Sheikh Zayed print connector is offline.", "موصل الطباعة في الشيخ زايد غير متصل."), at: iso(now - 2 * 3600_000), read: true, href: "/owner/branches" },
  ];
  const audit: AuditEvent[] = [
    { id: "au1", scope: "platform", actor: "CafeHub Admin", action: l("Rejected onboarding request", "رفض طلب انضمام"), target: "Dokkan Coffee", at: iso(now - 8 * DAY) },
    { id: "au2", scope: "platform", actor: "System", action: l("Provisioning succeeded", "اكتمل التجهيز"), target: "Beit El Bon", at: iso(now - 65 * DAY) },
    { id: "au3", scope: "platform", actor: "System", action: l("Renewal payment failed", "فشل دفع التجديد"), target: "Kahwa Lab", at: iso(now - 3 * DAY) },
    { id: "au4", scope: "platform", actor: "CafeHub Admin", action: l("Suspended tenant", "تعليق مستأجر"), target: "Sukkar Corner", at: iso(now - 19 * DAY) },
    { id: "au5", scope: "tenant", scopeId: MAIN_CAFE, actor: "Karim Mansour", action: l("Changed price", "تغيير سعر"), target: "Matcha Latte 95 → 105", at: iso(now - 6 * DAY) },
    { id: "au6", scope: "tenant", scopeId: MAIN_CAFE, actor: "Karim Mansour", action: l("Made unavailable in branch", "إيقاف في فرع"), target: "Molten Cake · Sheikh Zayed", at: iso(now - 2 * DAY) },
  ];

  return {
    version: DATA_VERSION, seededAt: iso(now), requests, tenants, cafes, branches, tables, staff, categories, products, wifiPackages,
    orders, bills, payments, receipts, wifiTokens, printJobs, inventory, batches, movements, attendance, notifications, audit,
    counters: { order: { [MAIN_CAFE]: orderNo, cafe_beit: 100 }, receipt: receiptNo },
    platform: { platformName: "CafeHub", supportEmail: "support@cafehub.app", autoQueueProvisioning: true, maintenanceBanner: false },
  };
}
