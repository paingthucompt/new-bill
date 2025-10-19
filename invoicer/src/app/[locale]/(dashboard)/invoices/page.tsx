import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { formatTHB, formatMMK } from "@/lib/format";
import { Button } from "@/components/ui/button";

type InvoicesPageProps = {
  params: { locale: string };
  searchParams: { period?: string; status?: string };
};

async function getInvoices(filter: { period?: string; status?: string }) {
  return prisma.invoice.findMany({
    where: {
      period: filter.period,
      status: filter.status as any,
    },
    include: { client: true },
    orderBy: { createdAt: "desc" },
  });
}

export default async function InvoicesPage({
  params,
  searchParams,
}: InvoicesPageProps) {
  const invoices = await getInvoices(searchParams);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Invoices</h1>
          <p className="text-sm text-muted-foreground">
            Generate and track payout invoices.
          </p>
        </div>
        <Button asChild>
          <Link href={`/${params.locale}/invoices/new`}>New Invoice</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent invoices</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {invoices.map((invoice) => (
            <Link
              key={invoice.id}
              href={`/${params.locale}/invoices/${invoice.id}`}
              className="flex flex-col gap-2 rounded-md border border-border p-4 transition hover:border-foreground/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold">
                    {invoice.number} · {invoice.client.name}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Period {invoice.period}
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
              <div className="text-sm text-muted-foreground">
                Net:{" "}
                {invoice.currency === "MMK"
                  ? formatMMK(Number(invoice.netMMK ?? 0))
                  : formatTHB(Number(invoice.netTHB))}
              </div>
            </Link>
          ))}
          {invoices.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No invoices generated yet.
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
