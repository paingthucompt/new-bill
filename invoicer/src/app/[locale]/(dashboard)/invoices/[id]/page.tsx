import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { InvoiceView } from "@/components/invoices/invoice-view";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { InvoiceActions } from "@/components/invoices/invoice-actions";

type InvoicePageProps = {
  params: { locale: string; id: string };
};

async function getInvoice(id: string) {
  return prisma.invoice.findUnique({
    where: { id },
    include: {
      client: true,
      items: true,
    },
  });
}

export default async function InvoicePage({ params }: InvoicePageProps) {
  const invoice = await getInvoice(params.id);

  if (!invoice) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{invoice.number}</h1>
          <p className="text-sm text-muted-foreground">
            {invoice.client.name} · {invoice.period}
          </p>
        </div>
        <Badge
          variant={
            invoice.status === "PAID"
              ? "success"
              : invoice.status === "SENT"
              ? "secondary"
              : "outline"
          }
        >
          {invoice.status}
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <InvoiceActions invoiceId={invoice.id} defaultEmail={invoice.client.notes ?? ""} />
        </CardContent>
      </Card>

      <div className="overflow-hidden rounded-xl border shadow-sm">
        <InvoiceView invoice={invoice} />
      </div>
    </div>
  );
}
