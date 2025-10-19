import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clientSchema } from "@/lib/validators/client";
import { getSession } from "@/lib/session";
import { Role } from "@prisma/client";

export async function GET() {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const clients = await prisma.client.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ clients });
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
  const parsed = clientSchema.safeParse(data);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { fixedFeeTHB, feePercent, ...rest } = parsed.data;
  const client = await prisma.client.create({
    data: {
      ...rest,
      phone: rest.phone || null,
      country: rest.country || null,
      city: rest.city || null,
      address: rest.address || null,
      taxId: rest.taxId || null,
      notes: rest.notes || null,
      fixedFeeTHB,
      feePercent,
    },
  });

  return NextResponse.json({ client }, { status: 201 });
}
