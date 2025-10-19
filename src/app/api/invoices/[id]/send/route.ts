import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { getMailer } from "@/lib/mailer";
import { generateInvoicePdf } from "@/lib/pdf";

type Params = { params: { id: string } };

export async function POST(request: Request, { params }: Params) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { to } = await request.json();
  if (!to) {
    return NextResponse.json({ error: "Missing recipient" }, { status: 400 });
  }

  const invoice = await prisma.invoice.findUnique({
    where: { id: params.id },
    include: { client: true, items: true },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const pdfBuffer = await generateInvoicePdf(invoice);
  const transporter = getMailer();

  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to,
    subject: `Invoice ${invoice.number}`,
    text: `Hello ${invoice.client.name},\n\nPlease find attached invoice ${invoice.number} for period ${invoice.period}.\n\nThank you.`,
    html: `<p>Hello ${invoice.client.name},</p><p>Please find attached invoice <strong>${invoice.number}</strong> for period ${invoice.period}.</p><p>Thank you.</p>`,
    attachments: [
      {
        filename: `${invoice.number}.pdf`,
        content: pdfBuffer,
      },
    ],
  });

  return NextResponse.json({ sent: true });
}
