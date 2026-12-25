import { describe, expect, it } from "vitest";
import { ApiError, firstFieldError } from "./errors/api-error";
import { formatApiDate, toApiDateRange } from "./tenant/branch-context";
import { tableUrl } from "../shared/utils/table-url";
import { INVENTORY_UNITS, STOCK_MOVEMENT_TYPES } from "../features/owner/pages/OwnerInventoryPage";

describe("Remediation regressions (AUD-01 through AUD-15)", () => {
  describe("firstFieldError (AUD-12)", () => {
    it("matches ProblemDetails field error keys case-insensitively", () => {
      const err = new ApiError({
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        fieldErrors: {
          Unit: ["Unit must be one of Kg, G, L, Ml, Piece, Pack."],
          guestDisplayName: ["Display name cannot contain digits."],
        },
      });
      expect(firstFieldError(err, "unit")).toBe("Unit must be one of Kg, G, L, Ml, Piece, Pack.");
      expect(firstFieldError(err, "GuestDisplayName")).toBe("Display name cannot contain digits.");
      expect(firstFieldError(err, "nonExistent", "unit")).toBe("Unit must be one of Kg, G, L, Ml, Piece, Pack.");
      expect(firstFieldError(err, "missing")).toBeUndefined();
    });

    it("returns undefined for non-ApiError values or errors without fieldErrors", () => {
      expect(firstFieldError(new Error("boom"), "unit")).toBeUndefined();
      expect(firstFieldError(null, "unit")).toBeUndefined();
      const plain = new ApiError({ status: 500, code: "SERVER_ERROR", message: "Oops" });
      expect(firstFieldError(plain, "unit")).toBeUndefined();
    });
  });

  describe("Timezone-aware API date formatting (AUD-10)", () => {
    it("formats UTC vs Africa/Cairo differently across midnight boundary", () => {
      // 2026-06-15T22:30:00Z is 2026-06-15 in UTC and 2026-06-16 in Africa/Cairo (UTC+3 in summer).
      const ts = Date.parse("2026-06-15T22:30:00.000Z");
      expect(formatApiDate(ts, "UTC")).toBe("2026-06-15");
      expect(formatApiDate(ts, "Africa/Cairo")).toBe("2026-06-16");
    });

    it("converts date ranges using café timezone and falls back safely for invalid zones", () => {
      const from = Date.parse("2026-06-14T22:30:00.000Z");
      const to = Date.parse("2026-06-15T22:30:00.000Z");
      expect(toApiDateRange({ from, to }, "UTC")).toEqual({ from: "2026-06-14", to: "2026-06-15" });
      expect(toApiDateRange({ from, to }, "Africa/Cairo")).toEqual({ from: "2026-06-15", to: "2026-06-16" });
      expect(formatApiDate(to, "Invalid/Timezone_Name")).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });

  describe("tableUrl (AUD-01)", () => {
    it("includes cafe slug query param when provided and preserves token-only URL otherwise", () => {
      const withoutSlug = tableUrl({ id: "tbl-1", qrToken: "tok123" });
      expect(withoutSlug).toContain("/t/tbl-1?");
      expect(withoutSlug).toContain("v=tok123");
      expect(withoutSlug).not.toContain("cafe=");

      const withSlug = tableUrl({ id: "tbl-1", qrToken: "tok123" }, "demo-nagma");
      expect(withSlug).toContain("/t/tbl-1?");
      expect(withSlug).toContain("v=tok123");
      expect(withSlug).toContain("cafe=demo-nagma");
    });
  });

  describe("Inventory enum contracts (AUD-02)", () => {
    it("matches exact case-sensitive backend Unit and StockMovementType enums", () => {
      expect(INVENTORY_UNITS).toEqual(["Kg", "G", "L", "Ml", "Piece", "Pack"]);
      expect(STOCK_MOVEMENT_TYPES).toEqual(["Receive", "Consume", "Waste", "Adjust"]);
    });
  });
});
