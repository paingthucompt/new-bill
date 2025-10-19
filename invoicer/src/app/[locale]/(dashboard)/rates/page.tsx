import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RateForm } from "@/components/rates/rate-form";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

async function getRates() {
  return prisma.exchangeRate.findMany({
    orderBy: { asOfDate: "desc" },
  });
}

export default async function RatesPage() {
  const rates = await getRates();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Update exchange rate</CardTitle>
        </CardHeader>
        <CardContent>
          <RateForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>THB → MMK</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rates.map((rate) => (
                <TableRow key={rate.id}>
                  <TableCell>{rate.asOfDate.toISOString().slice(0, 10)}</TableCell>
                  <TableCell>{Number(rate.thbToMmk).toFixed(4)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
