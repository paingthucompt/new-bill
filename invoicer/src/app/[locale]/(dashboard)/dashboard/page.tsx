import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { formatTHB } from "@/lib/format";
import { endOfMonth, startOfMonth } from "date-fns";

async function getDashboardData() {
  const now = new Date();
  const start = startOfMonth(now);
  const end = endOfMonth(now);

  const [payouts, invoicesGenerated, invoicesPaid] = await Promise.all([
    prisma.payout.aggregate({
      _sum: { grossTHB: true },
      where: { period: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}` },
    }),
    prisma.invoice.aggregate({
      _sum: { feeTHB: true },
      where: {
        createdAt: {
          gte: start,
          lte: end,
        },
      },
    }),
    prisma.invoice.count({
      where: {
        status: "PAID",
        updatedAt: {
          gte: start,
          lte: end,
        },
      },
    }),
  ]);

  const totalPayouts = Number(payouts._sum.grossTHB ?? 0);
  const feesCollected = Number(invoicesGenerated._sum.feeTHB ?? 0);

  return {
    totalPayouts,
    feesCollected,
    invoicesPaid,
  };
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Total payouts this month</CardTitle>
        </CardHeader>
        <CardContent className="text-2xl font-semibold">
          {formatTHB(data.totalPayouts)}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Fees collected</CardTitle>
        </CardHeader>
        <CardContent className="text-2xl font-semibold">
          {formatTHB(data.feesCollected)}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Invoices marked paid</CardTitle>
        </CardHeader>
        <CardContent className="text-2xl font-semibold">
          {data.invoicesPaid}
        </CardContent>
      </Card>
    </div>
  );
}
