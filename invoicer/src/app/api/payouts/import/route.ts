import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { payoutImportSchema } from "@/lib/validators/payout";
import { getSession } from "@/lib/session";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const json = await request.json();
  const parsed = payoutImportSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { clientId, records, usdToThb } = parsed.data;

  const client = await prisma.client.findUnique({ where: { id: clientId } });
  if (!client) {
    return NextResponse.json({ error: "Client not found" }, { status: 404 });
  }

  let computedRecords;
  try {
    computedRecords = records.map((record) => {
      if (record.grossTHB != null) {
        return record;
      }
      if (record.grossUSD != null && usdToThb) {
        return {
          ...record,
          grossTHB: Number((record.grossUSD ?? 0) * usdToThb),
        };
      }
      throw new Error(
        `Missing THB amount for period ${record.period}, source ${record.source}`
      );
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Conversion error for payout record",
      },
      { status: 400 }
    );
  }

  await prisma.$transaction(
    computedRecords.map((record) =>
      prisma.payout.upsert({
        where: {
          clientId_referenceId: {
            clientId,
            referenceId: record.referenceId ?? `${record.source}-${record.period}`,
          },
        },
        update: {
          source: record.source,
          period: record.period,
          grossUSD: record.grossUSD,
          grossTHB: record.grossTHB!,
        },
        create: {
          clientId,
          source: record.source,
          period: record.period,
          grossUSD: record.grossUSD,
          grossTHB: record.grossTHB!,
          referenceId:
            record.referenceId ?? `${record.source}-${record.period}`,
        },
      })
    )
  );

  return NextResponse.json({ ok: true });
}
