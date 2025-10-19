import Decimal from "decimal.js";
import { Currency } from "@prisma/client";

Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_EVEN });

export function roundTHB(value: Decimal.Value) {
  return new Decimal(value).toDecimalPlaces(2, Decimal.ROUND_HALF_EVEN);
}

export function roundMMK(value: Decimal.Value) {
  return new Decimal(value).toDecimalPlaces(0, Decimal.ROUND_HALF_UP);
}

export interface InvoiceCalculationInput {
  grossTHB: Decimal.Value;
  feePercent: Decimal.Value;
  fixedFeeTHB?: Decimal.Value | null;
  currency: Currency;
  rateTHBtoMMK?: Decimal.Value | null;
}

export interface InvoiceCalculationResult {
  grossTHB: Decimal;
  feeTHB: Decimal;
  netTHB: Decimal;
  netMMK?: Decimal;
}

export function calculateInvoiceTotals(
  input: InvoiceCalculationInput
): InvoiceCalculationResult {
  const grossTHB = roundTHB(input.grossTHB);
  const percentFee = grossTHB
    .mul(new Decimal(input.feePercent).div(100))
    .toDecimalPlaces(2, Decimal.ROUND_HALF_EVEN);
  const fixedFee = input.fixedFeeTHB
    ? roundTHB(input.fixedFeeTHB)
    : new Decimal(0);
  const feeTHB = roundTHB(percentFee.add(fixedFee));
  const netTHB = roundTHB(grossTHB.sub(feeTHB));

  if (input.currency === Currency.MMK) {
    const rate = input.rateTHBtoMMK ? new Decimal(input.rateTHBtoMMK) : null;
    if (!rate) {
      throw new Error("Exchange rate missing for MMK invoice");
    }
    const netMMK = roundMMK(netTHB.mul(rate));
    return { grossTHB, feeTHB, netTHB, netMMK };
  }

  return { grossTHB, feeTHB, netTHB };
}

export function calculateFeeAmount(
  grossTHB: Decimal.Value,
  feePercent: Decimal.Value,
  fixedFeeTHB?: Decimal.Value | null
) {
  return calculateInvoiceTotals({
    grossTHB,
    feePercent,
    fixedFeeTHB,
    currency: Currency.THB,
  }).feeTHB;
}
