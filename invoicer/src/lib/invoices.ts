import Decimal from "decimal.js";
import { Currency, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { calculateInvoiceTotals } from "@/lib/calculations";
import { endOfMonth, parseISO } from "date-fns";

export async function generateInvoiceNumber(clientId: string, period: string) {
  const client = await prisma.client.findUnique({
    where: { id: clientId },
    select: { name: true },
  });

  if (!client) {
    throw new Error("Client not found");
  }

  const prefix = client.name
    .replace(/[^A-Za-z0-9]/g, "")
    .slice(0, 4)
    .toUpperCase()
    .padEnd(4, "X");

  const count = await prisma.invoice.count({
    where: { clientId, period },
  });

  const [year, month] = period.split("-");

  return `INV-${year}${month}-${prefix}-${String(count + 1).padStart(3, "0")}`;
}

export async function getLatestRateForPeriod(period: string) {
  const target = endOfMonth(parseISO(`${period}-01`));

  const rate = await prisma.exchangeRate.findFirst({
    where: { asOfDate: { lte: target } },
    orderBy: { asOfDate: "desc" },
  });

  return rate;
}

export async function calculateInvoiceDraft(clientId: string, period: string) {
  const client = await prisma.client.findUnique({
    where: { id: clientId },
    include: {
      payouts: {
        where: { period },
      },
    },
  });

  if (!client) {
    throw new Error("Client not found");
  }

  const grossTHB = client.payouts.reduce(
    (sum, payout) => sum.add(new Decimal(payout.grossTHB)),
    new Decimal(0)
  );

  const rate = await getLatestRateForPeriod(period);

  const totals = calculateInvoiceTotals({
    grossTHB,
    feePercent: client.feePercent,
    fixedFeeTHB: client.fixedFeeTHB,
    currency: client.currencyPreference,
    rateTHBtoMMK: rate?.thbToMmk ?? null,
  });

  const items = Object.values(
    client.payouts.reduce<Record<string, { description: string; amount: Decimal }>>(
      (acc, payout) => {
        if (!acc[payout.source]) {
          acc[payout.source] = {
            description: payout.source,
            amount: new Decimal(0),
          };
        }
        acc[payout.source].amount = acc[payout.source].amount.add(
          new Decimal(payout.grossTHB)
        );
        return acc;
      },
      {}
    )
  );

  return {
    client,
    grossTHB,
    totals,
    rate,
    items,
  };
}

export async function createInvoice(options: {
  clientId: string;
  period: string;
}) {
  const { clientId, period } = options;
  const draft = await calculateInvoiceDraft(clientId, period);

  if (!draft.items.length) {
    throw new Error("No payouts found for this period");
  }

  const invoiceNumber = await generateInvoiceNumber(clientId, period);

  const invoice = await prisma.invoice.create({
    data: {
      clientId,
      period,
      number: invoiceNumber,
      grossTHB: draft.grossTHB.toNumber(),
      feePercent: draft.client.feePercent,
      fixedFeeTHB: draft.client.fixedFeeTHB,
      feeTHB: draft.totals.feeTHB.toNumber(),
      netTHB: draft.totals.netTHB.toNumber(),
      currency: draft.client.currencyPreference,
      rateTHBtoMMK: draft.rate?.thbToMmk ?? null,
      netMMK: draft.totals.netMMK?.toNumber() ?? null,
      items: {
        create: draft.items.map((item) => ({
          description: item.description,
          priceTHB: item.amount.toNumber(),
          totalTHB: item.amount.toNumber(),
        })),
      },
    },
    include: {
      client: true,
      items: true,
    },
  });

  return invoice;
}
