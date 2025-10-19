import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CreateClientDialog } from "@/components/clients/create-client-dialog";

async function getClients() {
  return prisma.client.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      invoices: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });
}

type ClientsPageProps = {
  params: { locale: string };
};

export default async function ClientsPage({ params }: ClientsPageProps) {
  const clients = await getClients();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Clients</h1>
          <p className="text-sm text-muted-foreground">
            Manage payout settings per client
          </p>
        </div>
        <CreateClientDialog locale={params.locale} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {clients.map((client) => (
          <Card key={client.id}>
            <CardHeader className="space-y-2">
              <CardTitle className="flex items-center justify-between gap-2 text-base">
                <span>{client.name}</span>
                <Badge variant={client.active ? "success" : "secondary"}>
                  {client.active ? "Active" : "Inactive"}
                </Badge>
              </CardTitle>
              <div className="text-xs text-muted-foreground">
                Fee: {client.feePercent.toString()}% +
                {" "}
                {client.fixedFeeTHB ? `${client.fixedFeeTHB.toString()} THB` : "0 THB"}
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="text-muted-foreground">
                {client.currencyPreference} · {client.country ?? "—"}
              </div>
              <div className="flex items-center justify-between">
                <Button variant="outline" asChild size="sm">
                  <Link href={`/${params.locale}/clients/${client.id}`}>Open</Link>
                </Button>
                <div className="text-xs text-muted-foreground">
                  Last invoice: {client.invoices[0]?.number ?? "—"}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
