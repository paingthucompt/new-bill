import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { exchangeRateSchema } from "@/lib/validators/rate";
import { Role } from "@prisma/client";

export async function GET() {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rates = await prisma.exchangeRate.findMany({
    orderBy: { asOfDate: "desc" },
  });

  return NextResponse.json({ rates });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== Role.ADMIN) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const data = await request.json();
  const parsed = exchangeRateSchema.safeParse(data);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const rate = await prisma.exchangeRate.upsert({
    where: { asOfDate: new Date(parsed.data.asOfDate) },
    update: { thbToMmk: parsed.data.thbToMmk },
    create: {
      asOfDate: new Date(parsed.data.asOfDate),
      thbToMmk: parsed.data.thbToMmk,
    },
  });

  return NextResponse.json({ rate }, { status: 201 });
}
