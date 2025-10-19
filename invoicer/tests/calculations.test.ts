import { describe, expect, it } from "vitest";
import { calculateInvoiceTotals, roundMMK, roundTHB } from "@/lib/calculations";

enum Currency {
  THB = "THB",
  MMK = "MMK",
}

describe("rounding helpers", () => {
  it("rounds THB with bankers rounding", () => {
    expect(roundTHB(10.125).toNumber()).toBe(10.12);
    expect(roundTHB(10.135).toNumber()).toBe(10.14);
  });

  it("rounds MMK to whole kyat", () => {
    expect(roundMMK(1000.4).toNumber()).toBe(1000);
    expect(roundMMK(1000.5).toNumber()).toBe(1001);
  });
});

describe("invoice totals", () => {
  it("calculates THB invoice totals", () => {
    const totals = calculateInvoiceTotals({
      grossTHB: 100000,
      feePercent: 10,
      fixedFeeTHB: 5000,
      currency: Currency.THB as any,
    });

    expect(totals.grossTHB.toNumber()).toBe(100000);
    expect(totals.feeTHB.toNumber()).toBe(15000);
    expect(totals.netTHB.toNumber()).toBe(85000);
  });

  it("calculates MMK invoice totals with rate", () => {
    const totals = calculateInvoiceTotals({
      grossTHB: 70000,
      feePercent: 5,
      fixedFeeTHB: 0,
      currency: Currency.MMK as any,
      rateTHBtoMMK: 38.5,
    });

    expect(totals.netTHB.toNumber()).toBe(66500);
    expect(totals.netMMK?.toNumber()).toBe(66500 * 38.5);
  });
});
