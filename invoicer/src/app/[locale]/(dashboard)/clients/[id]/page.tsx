import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EditClientForm } from "@/components/clients/edit-client-form";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { formatTHB } from "@/lib/format";

type ClientDetailPageProps = {
  params: { id: string; locale: string };
};

async function getClient(id: string) {
  return prisma.client.findUnique({
    where: { id },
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
}

export default async function ClientDetailPage({
  params,
}: ClientDetailPageProps) {
  const client = await getClient(params.id);

  if (!client) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">{client.name}</h1>
        <p className="text-sm text-muted-foreground">
          Last updated {client.updatedAt.toLocaleDateString()}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <EditClientForm client={client} />
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Payouts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {client.payouts.length === 0 ? (
              <p className="text-muted-foreground">No payouts imported yet.</p>
            ) : (
              client.payouts.map((payout) => (
                <div
                  key={payout.id}
                  className="flex items-center justify-between border-b border-border pb-2 last:border-none last:pb-0"
                >
                  <div>
                    <div className="font-medium">{payout.source}</div>
                    <div className="text-xs text-muted-foreground">
                      {payout.period} · {payout.referenceId ?? "No reference"}
                    </div>
                  </div>
                  <div>{formatTHB(Number(payout.grossTHB))}</div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Invoices</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {client.invoices.length === 0 ? (
              <p className="text-muted-foreground">No invoices yet.</p>
            ) : (
              client.invoices.map((invoice) => (
                <Link
                  key={invoice.id}
                  href={`/${params.locale}/invoices/${invoice.id}`}
                  className="flex items-center justify-between rounded-md border border-transparent px-2 py-2 transition hover:border-border"
                >
                  <div>
                    <div className="font-medium">{invoice.number}</div>
                    <div className="text-xs text-muted-foreground">
                      {invoice.period}
                    </div>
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
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
