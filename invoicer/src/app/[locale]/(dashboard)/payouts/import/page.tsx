import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImportPayoutsForm } from "@/components/payouts/import-form";

type PayoutImportPageProps = {
  params: { locale: string };
};

async function getClients() {
  return prisma.client.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, currencyPreference: true },
  });
}

export default async function PayoutImportPage({ params }: PayoutImportPageProps) {
  const clients = await getClients();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Import payouts</CardTitle>
      </CardHeader>
      <CardContent>
        <ImportPayoutsForm clients={clients} locale={params.locale} />
      </CardContent>
    </Card>
  );
}
