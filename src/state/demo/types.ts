import type { Localized } from "@/i18n";

export type ID = string;
export type ISO = string;

export type Role = "super_admin" | "owner" | "captain" | "barista" | "guest";
export type StaffRole = "manager" | "captain" | "barista" | "kitchen" | "cashier";
export type Station = "bar" | "kitchen";

/* ---------- Platform ---------- */
export interface Plan {
  id: ID;
  name: Localized;
  tagline: Localized;
  monthlyPrice: number;
  /** Demo entitlements only — not approved commercial limits (PRD TBD-01). */
  entitlements: Localized[];
  popular?: boolean;
}

export type BillingPeriod = "monthly" | "yearly";
export type SubPaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type ReviewStatus = "awaiting_payment" | "awaiting_review" | "approved" | "rejected";
export type ProvisioningStatus = "not_started" | "queued" | "running" | "succeeded" | "failed";

export interface SubscriptionPayment {
  id: ID;
  amount: number;
  method: "card" | "wallet" | "instapay";
  status: SubPaymentStatus;
  reference: string;
  at: ISO;
  period: BillingPeriod;
}

export interface OnboardingRequest {
  id: ID;
  createdAt: ISO;
  ownerName: string;
  email: string;
  phone: string;
  cafeName: string;
  city: string;
  address: string;
  businessType: "independent" | "chain" | "kiosk";
  expectedBranches: number;
  expectedTables: number;
  planId: ID;
  billing: BillingPeriod;
  payments: SubscriptionPayment[];
  review: ReviewStatus;
  reviewedAt?: ISO;
  reviewNote?: string;
  rejectionReason?: string;
  refundStatus?: "not_applicable" | "pending" | "completed";
  provisioning: ProvisioningStatus;
  provisioningStep: number;
  provisioningLog: { at: ISO; message: Localized; ok: boolean }[];
  tenantId?: ID;
  simulateFailure?: boolean;
}

export interface Tenant {
  id: ID;
  cafeId: ID;
  requestId?: ID;
  name: string;
  slug: string;
  ownerName: string;
  email: string;
  phone: string;
  city: string;
  planId: ID;
  billing: BillingPeriod;
  status: "active" | "suspended";
  subscriptionStatus: "active" | "past_due" | "cancelled";
  createdAt: ISO;
  renewsAt: ISO;
  dbRef: string;
  payments: SubscriptionPayment[];
}

/* ---------- Tenant (cafe) ---------- */
export interface Cafe {
  id: ID;
  tenantId: ID;
  name: Localized;
  tagline: Localized;
  description: Localized;
  phone: string;
  email: string;
  instagram: string;
  brandColor: "espresso" | "coffee" | "sage";
  wifiPolicy: "free" | "paid";
  freeWifi: { ssid: string; password: string };
  googleReviewUrl: string;
  receiptFooter: Localized;
  settings?: CafeSettings;
}

/** Owner-controlled café settings. Missing values fall back to DEFAULT_CAFE_SETTINGS (config.ts). */
export interface CafeSettings {
  autoPrintReceipts: boolean;
  guestMenuLanguage: "ar" | "en";
  notifyNewOrders: boolean;
  notifyPaymentIssues: boolean;
  notifyStockAlerts: boolean;
  dailySummaryEmail: boolean;
}

export interface Branch {
  id: ID;
  cafeId: ID;
  name: Localized;
  address: Localized;
  phone: string;
  hours: string;
  status: "active" | "inactive";
  printer: { connector: "windows" | "android"; status: "online" | "offline" };
}

export interface Table {
  id: ID;
  branchId: ID;
  label: string;
  seats: number;
  area: Localized;
  active: boolean;
  /** Incremented when a QR is reassigned/reprinted; old QR versions stop resolving. */
  qrVersion: number;
  qrToken: string;
}

export interface StaffMember {
  id: ID;
  cafeId: ID;
  name: string;
  phone: string;
  email: string;
  role: StaffRole;
  branchIds: ID[];
  station: Station | null;
  active: boolean;
  permissions: string[];
  joinedAt: ISO;
}

export interface Category {
  id: ID;
  cafeId: ID;
  name: Localized;
  parentId: ID | null;
  sort: number;
  icon: string;
}

export interface Variant { id: ID; name: Localized; priceDelta: number }
export interface AddOn { id: ID; name: Localized; price: number }

export interface Product {
  id: ID;
  cafeId: ID;
  categoryId: ID;
  name: Localized;
  description: Localized;
  image: string;
  price: number;
  prepMinutes: number;
  station: Station;
  active: boolean;
  /** branchId -> available. Missing key = available. */
  availability: Record<ID, boolean>;
  variants: Variant[];
  addOns: AddOn[];
  tags: ("popular" | "new" | "vegan" | "caffeine_free" | "cold" | "sweet")[];
}

export interface WifiPackage {
  id: ID;
  cafeId: ID;
  name: Localized;
  minutes: number;
  price: number;
  active: boolean;
}

/* ---------- Orders & billing ---------- */
export type OrderStatus = "pending" | "accepted" | "rejected" | "preparing" | "ready" | "served";
export type LineStatus = "queued" | "preparing" | "ready";

export interface OrderItem {
  id: ID;
  productId: ID;
  /** Snapshots taken at submission — later price edits never change them. */
  name: Localized;
  variant: Localized | null;
  addOns: Localized[];
  unitPrice: number;
  qty: number;
  station: Station;
  prepMinutes: number;
  note?: string;
  lineStatus: LineStatus;
}

export interface WifiLine {
  id: ID;
  packageId: ID;
  name: Localized;
  minutes: number;
  price: number;
}

export interface Order {
  id: ID;
  number: number;
  cafeId: ID;
  branchId: ID;
  tableId: ID;
  billId: ID;
  source: "qr" | "captain";
  customerName: string | null;
  captainId: ID | null;
  items: OrderItem[];
  wifi: WifiLine[];
  subtotal: number;
  total: number;
  status: OrderStatus;
  rejectionReason?: string;
  createdAt: ISO;
  updatedAt: ISO;
  events: { status: OrderStatus | "created"; at: ISO; by: string }[];
  idempotencyKey: string;
  /** device that placed a guest order — lets the guest see only their own orders */
  deviceId?: string;
}

export type PaymentMethod = "cash" | "online";
export interface Payment {
  id: ID;
  billId: ID;
  method: PaymentMethod;
  amount: number;
  status: "pending" | "confirmed" | "failed";
  createdAt: ISO;
  confirmedAt?: ISO;
  confirmedBy?: string;
  reference: string;
  initiatedBy: "guest" | "staff";
}

export interface Bill {
  id: ID;
  orderId: ID;
  branchId: ID;
  tableId: ID;
  total: number;
  createdAt: ISO;
  receiptId?: ID;
}

export interface Receipt {
  id: ID;
  number: string;
  billId: ID;
  issuedAt: ISO;
}

export interface WifiToken {
  id: ID;
  code: string;
  orderId: ID;
  billId: ID;
  wifiLineId: ID;
  minutes: number;
  status: "issued" | "active" | "expired";
  issuedAt: ISO;
}

export interface PrintJob {
  id: ID;
  branchId: ID;
  kind: "receipt" | "ticket";
  refId: ID;
  label: string;
  status: "queued" | "printed" | "failed";
  at: ISO;
}

/* ---------- Inventory ---------- */
export interface InventoryItem {
  id: ID;
  cafeId: ID;
  name: Localized;
  unit: "kg" | "g" | "L" | "ml" | "pcs" | "pack";
  category: Localized;
  threshold: number;
  active: boolean;
}

export interface StockBatch {
  id: ID;
  itemId: ID;
  branchId: ID;
  code: string;
  qty: number;
  receivedAt: ISO;
  expiresAt: ISO | null;
  supplierNote?: string;
}

export type MovementType = "receive" | "consume" | "waste" | "adjust";
export interface StockMovement {
  id: ID;
  itemId: ID;
  branchId: ID;
  batchId?: ID;
  type: MovementType;
  /** signed quantity: receive > 0, consume/waste < 0, adjust either */
  qty: number;
  reason: string;
  at: ISO;
  by: string;
}

/* ---------- People ops & system ---------- */
export interface AttendanceRecord {
  id: ID;
  staffId: ID;
  branchId: ID;
  date: string; // yyyy-mm-dd
  checkIn: ISO;
  checkOut?: ISO;
}

export interface AppNotification {
  id: ID;
  audience: "super_admin" | "owner" | "staff" | "applicant";
  scopeId?: ID; // cafeId / requestId
  title: Localized;
  body: Localized;
  at: ISO;
  read: boolean;
  href?: string;
}

export interface AuditEvent {
  id: ID;
  scope: "platform" | "tenant";
  scopeId?: ID;
  actor: string;
  action: Localized;
  target: string;
  at: ISO;
}

export interface OcrDraftRow {
  id: ID;
  name: Localized;
  category: string;
  price: number;
  confidence: number;
  include: boolean;
}
