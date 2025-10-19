import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateInvoiceForm } from "@/components/invoices/create-invoice-form";

async function getClients() {
  return prisma.client.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, currencyPreference: true },
  });
}

type NewInvoicePageProps = {
  params: { locale: string };
  searchParams: { clientId?: string; period?: string };
};

export default async function NewInvoicePage({ searchParams }: NewInvoicePageProps) {
  const clients = await getClients();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create invoice</CardTitle>
      </CardHeader>
      <CardContent>
        <CreateInvoiceForm
          clients={clients}
          initialClientId={searchParams.clientId}
          initialPeriod={searchParams.period}
        />
      </CardContent>
    </Card>
  );
}
