import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { InvoiceStatus } from "@prisma/client";

type Params = {
  params: { id: string };
};

export async function GET(_: Request, { params }: Params) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const invoice = await prisma.invoice.findUnique({
    where: { id: params.id },
    include: {
      client: true,
      items: true,
    },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ invoice });
}

export async function PATCH(request: Request, { params }: Params) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json();

  const data: Record<string, any> = {};
  if (payload.status && Object.values(InvoiceStatus).includes(payload.status)) {
    data.status = payload.status as InvoiceStatus;
  }
  if (payload.pdfUrl) {
    data.pdfUrl = payload.pdfUrl;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "No changes" }, { status: 400 });
  }

  const invoice = await prisma.invoice.update({
    where: { id: params.id },
    data,
  });

  return NextResponse.json({ invoice });
}
