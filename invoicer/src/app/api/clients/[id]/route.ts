import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clientSchema } from "@/lib/validators/client";
import { getSession } from "@/lib/session";
import { Role } from "@prisma/client";

type Params = {
  params: {
    id: string;
  };
};

export async function GET(_: Request, { params }: Params) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const client = await prisma.client.findUnique({
    where: { id: params.id },
    include: {
      invoices: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      payouts: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });

  if (!client) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ client });
}

export async function PATCH(request: Request, { params }: Params) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== Role.ADMIN) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const data = await request.json();
  const parsed = clientSchema.partial().safeParse(data);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const updateData = parsed.data;

  const client = await prisma.client.update({
    where: { id: params.id },
    data: {
      ...updateData,
      phone: updateData.phone === "" ? null : updateData.phone,
      country: updateData.country === "" ? null : updateData.country,
      city: updateData.city === "" ? null : updateData.city,
      address: updateData.address === "" ? null : updateData.address,
      taxId: updateData.taxId === "" ? null : updateData.taxId,
      notes: updateData.notes === "" ? null : updateData.notes,
      fixedFeeTHB: updateData.fixedFeeTHB ?? undefined,
      feePercent: updateData.feePercent ?? undefined,
    },
  });

  return NextResponse.json({ client });
}

export async function DELETE(_: Request, { params }: Params) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== Role.ADMIN) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.client.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
