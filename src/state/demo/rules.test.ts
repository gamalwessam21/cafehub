import { beforeEach, describe, expect, it, vi } from "vitest";
import { demo, useDemo } from "./store";
import { billSummary, stockLevel } from "./selectors";

const st = () => useDemo.getState().data;
const line = (productId: string, qty = 1) => ({ key: `k_${productId}_${Math.random()}`, productId, variantId: null, addOnIds: [], qty });
const place = (over: Partial<Parameters<typeof demo.submitOrder>[0]> = {}) => {
  const r = demo.submitOrder({ tableId: "tb_zamalek_4", lines: [line("p_croissant")], wifi: [], source: "qr", idempotencyKey: `idem_${Math.random()}`, ...over });
  if (!r.ok) throw new Error(r.error.en);
  return st().orders.find((o) => o.id === r.orderId)!;
};

beforeEach(() => {
  vi.useFakeTimers();
  demo.reset();
});

describe("orders", () => {
  it("submitting twice with the same idempotency key creates only one order", () => {
    const before = st().orders.length;
    const args = { tableId: "tb_zamalek_4", lines: [line("p_croissant")], wifi: [], source: "qr" as const, idempotencyKey: "same-key" };
    const a = demo.submitOrder(args);
    const b = demo.submitOrder(args);
    expect(a.ok && b.ok && a.orderId === b.orderId).toBe(true);
    expect(st().orders.length).toBe(before + 1);
  });

  it("keeps the submitted price after the owner changes the menu price", () => {
    const o = place({ lines: [line("p_croissant")] });
    const original = o.items[0].unitPrice;
    demo.setProductPrice("p_croissant", original + 40);
    expect(st().orders.find((x) => x.id === o.id)!.items[0].unitPrice).toBe(original);
    expect(place().items[0].unitPrice).toBe(original + 40);
  });

  it("blocks a product that is unavailable at the table's branch", () => {
    demo.setAvailability("p_croissant", "br_zamalek", false);
    const r = demo.submitOrder({ tableId: "tb_zamalek_4", lines: [line("p_croissant")], wifi: [], source: "qr", idempotencyKey: "x1" });
    expect(r.ok).toBe(false);
  });

  it("requires a customer name for captain-assisted orders", () => {
    const r = demo.submitOrder({ tableId: "tb_zamalek_4", lines: [line("p_croissant")], wifi: [], source: "captain", idempotencyKey: "x2" });
    expect(r.ok).toBe(false);
  });

  it("a rejected order can no longer be accepted", () => {
    const o = place();
    demo.rejectOrder(o.id, "Item just ran out");
    demo.acceptOrder(o.id);
    expect(st().orders.find((x) => x.id === o.id)!.status).toBe("rejected");
  });
});

describe("billing", () => {
  it("guest cash stays pending and unpaid until staff confirms it", () => {
    const o = place();
    const payId = demo.guestPay(o.billId, "cash")!;
    expect(billSummary(st(), o.billId)!.paid).toBe(0);
    demo.confirmPayment(payId);
    expect(billSummary(st(), o.billId)!.fullyPaid).toBe(true);
  });

  it("settles as Hybrid when cash and online both pay the bill, and as Cash when only cash does", () => {
    const o = place({ lines: [line("p_croissant", 2)] });
    demo.staffRecordPayment(o.billId, "cash", 50);
    demo.staffRecordPayment(o.billId, "online", billSummary(st(), o.billId)!.remaining);
    vi.runAllTimers();
    expect(billSummary(st(), o.billId)!.mode).toBe("hybrid");

    const c = place();
    demo.staffRecordPayment(c.billId, "cash", c.total);
    expect(billSummary(st(), c.billId)!.mode).toBe("cash");
  });

  it("issues a receipt only once the bill is fully paid, and only once", () => {
    const o = place({ lines: [line("p_croissant", 2)] });
    demo.staffRecordPayment(o.billId, "cash", 10);
    expect(st().bills.find((b) => b.id === o.billId)!.receiptId).toBeFalsy();
    demo.staffRecordPayment(o.billId, "cash", billSummary(st(), o.billId)!.remaining);
    demo._afterPayment(o.billId);
    expect(st().receipts.filter((r) => r.billId === o.billId)).toHaveLength(1);
  });

  it("issues exactly one unique WiFi token per WiFi package after full payment", () => {
    const o = place({ wifi: ["wf_3h"] });
    expect(st().wifiTokens.filter((w) => w.billId === o.billId)).toHaveLength(0);
    demo.staffRecordPayment(o.billId, "cash", o.total);
    demo._afterPayment(o.billId);
    const tokens = st().wifiTokens.filter((w) => w.billId === o.billId);
    expect(tokens).toHaveLength(1);
    expect(st().wifiTokens.filter((w) => w.code === tokens[0].code)).toHaveLength(1);
  });

  it("never records more than the remaining amount", () => {
    const o = place();
    const r = demo.staffRecordPayment(o.billId, "cash", o.total + 500);
    expect(r.ok && r.amount).toBe(o.total);
  });
});

describe("inventory", () => {
  it("stock on hand is the sum of receive, consume, waste and adjustment records", () => {
    const item = st().inventory[0];
    const start = stockLevel(st(), item.id, "br_zamalek");
    demo.receiveStock({ itemId: item.id, branchId: "br_zamalek", qty: 5, expiresAt: null });
    demo.recordMovement({ itemId: item.id, branchId: "br_zamalek", type: "waste", qty: 2, reason: "spilled" });
    demo.recordMovement({ itemId: item.id, branchId: "br_zamalek", type: "adjust", qty: -0.5, reason: "count" });
    expect(stockLevel(st(), item.id, "br_zamalek")).toBeCloseTo(start + 2.5);
  });
});

describe("menu import", () => {
  it("OCR imports are saved as inactive drafts, never auto-published", () => {
    const n = demo.applyOcrDraft("cafe_rawaq", [{ name: { en: "Test Latte", ar: "لاتيه" }, category: "Hot Coffee", price: 90 }]);
    expect(n).toBe(1);
    expect(st().products.find((p) => p.name.en === "Test Latte")!.active).toBe(false);
  });
});

describe("onboarding validation", () => {
  it("accepts Egyptian mobiles written with 0 or +20, rejects short numbers", async () => {
    const { isEgyptMobile } = await import("./util");
    expect(isEgyptMobile("010 1234 5678")).toBe(true);
    expect(isEgyptMobile("+201112345678")).toBe(true);
    expect(isEgyptMobile("0101234567")).toBe(false);
    expect(isEgyptMobile("01312345678")).toBe(false);
  });
});

describe("owner dashboard analytics", () => {
  const todayRange = () => ({ from: new Date().setHours(0, 0, 0, 0), to: Date.now() });

  it("a hybrid bill adds its money to Cash and Online, never as a third method", async () => {
    const { paymentSplit } = await import("./selectors");
    const before = paymentSplit(st(), "cafe_rawaq", todayRange(), "br_zamalek");
    const o = place();
    demo.staffRecordPayment(o.billId, "cash", 10);
    demo.staffRecordPayment(o.billId, "online", o.total - 10);
    vi.runAllTimers();
    const after = paymentSplit(st(), "cafe_rawaq", todayRange(), "br_zamalek");
    expect(after.hybridBills).toBe(before.hybridBills + 1);
    expect(after.collected - before.collected).toBeCloseTo(o.total, 2);
    expect(after.collected).toBeCloseTo(after.cash.amount + after.online.amount, 2);
  });

  it("previous period is the same window shifted back by the range's day count", async () => {
    const { previousRange } = await import("./selectors");
    const r = { from: new Date(2026, 10, 8).getTime(), to: new Date(2026, 10, 14, 15).getTime() };
    const p = previousRange(r);
    expect(r.from - p.from).toBe(7 * 86_400_000);
    expect(r.to - p.to).toBe(7 * 86_400_000);
  });

  it("unconfirmed guest cash shows as a leakage signal until staff confirm it", async () => {
    const { leakageSignals } = await import("./selectors");
    const o = place();
    const payId = demo.guestPay(o.billId, "cash")!;
    const cash = () => leakageSignals(st(), "cafe_rawaq", todayRange(), "br_zamalek").find((s) => s.id === "unconfirmed_cash")!;
    const pendingBefore = cash();
    expect(pendingBefore.count).toBeGreaterThanOrEqual(1);
    demo.confirmPayment(payId);
    expect(cash().count).toBe(pendingBefore.count - 1);
  });

  it("WiFi attach rate = orders with paid WiFi ÷ non-rejected orders", async () => {
    const { wifiAttach } = await import("./selectors");
    const w = wifiAttach(st(), "cafe_rawaq", { from: 0, to: Date.now() });
    expect(w.rate).toBeCloseTo((w.withWifi / w.eligible) * 100, 5);
    const rejected = place();
    demo.rejectOrder(rejected.id, "Closed");
    expect(wifiAttach(st(), "cafe_rawaq", { from: 0, to: Date.now() }).eligible).toBe(w.eligible);
  });

  it("does not name a peak hour with fewer than the minimum orders", async () => {
    const { peakHours } = await import("./selectors");
    const { DEMO } = await import("./config");
    const tiny = peakHours(st(), "cafe_rawaq", { from: Date.now() - 60_000, to: Date.now() });
    expect(tiny.total).toBeLessThan(DEMO.peakHoursMinOrders);
    expect(tiny.sufficient).toBe(false);
  });

  it("turning off automatic receipt printing still issues the digital receipt once", () => {
    demo.updateCafeSettings("cafe_rawaq", { autoPrintReceipts: false });
    const jobsBefore = st().printJobs.filter((j) => j.kind === "receipt").length;
    const o = place();
    demo.staffRecordPayment(o.billId, "cash", o.total);
    expect(billSummary(st(), o.billId)!.bill.receiptId).toBeTruthy();
    expect(st().printJobs.filter((j) => j.kind === "receipt").length).toBe(jobsBefore);
  });
});
