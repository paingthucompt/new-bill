"use client";

import { useCallback, useMemo, useState, useTransition } from "react";
import { useDropzone } from "react-dropzone";
import Papa from "papaparse";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

type ImportClient = {
  id: string;
  name: string;
  currencyPreference: string;
};

const formSchema = z.object({
  clientId: z.string().min(1),
  usdToThb: z.union([z.coerce.number(), z.literal(""), z.null()]).transform((val) => (val === "" ? null : Number(val))).nullable(),
});

type FormValues = z.infer<typeof formSchema>;

type CsvRecord = {
  source: string;
  grossUSD?: number | null;
  grossTHB?: number | null;
  period: string;
  referenceId?: string | null;
};

type ImportPayoutsFormProps = {
  clients: ImportClient[];
  locale: string;
};

export function ImportPayoutsForm({ clients }: ImportPayoutsFormProps) {
  const [records, setRecords] = useState<CsvRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      clientId: clients[0]?.id ?? "",
      usdToThb: null,
    },
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (!acceptedFiles.length) return;
    const file = acceptedFiles[0];
    Papa.parse<Record<string, any>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsed = results.data
          .map((row) => {
            const source = (row.source ?? row.Source ?? "") as string;
            const period = (row.period ?? row.Period ?? "") as string;
            const grossUSDRaw = row.grossUSD ?? row.GrossUSD ?? null;
            const grossTHBRaw = row.grossTHB ?? row.GrossTHB ?? null;

            return {
              source: source.trim(),
              period: period.trim(),
              referenceId: (row.referenceId ?? row.ReferenceId ?? null) as string | null,
              grossUSD:
                grossUSDRaw !== null && grossUSDRaw !== ""
                  ? Number(grossUSDRaw)
                  : null,
              grossTHB:
                grossTHBRaw !== null && grossTHBRaw !== ""
                  ? Number(grossTHBRaw)
                  : null,
            } satisfies CsvRecord;
          })
          .filter((record) => record.source && record.period);

        setRecords(parsed);
      },
      error: (parseError) => {
        setError(parseError.message);
      },
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { "text/csv": [".csv"] } });

  const requiresUsdRate = useMemo(
    () => records.some((record) => !record.grossTHB && record.grossUSD),
    [records]
  );

  const canSubmit = records.length > 0 && (!requiresUsdRate || form.watch("usdToThb") !== null);

  const handleSubmit = (values: FormValues) => {
    if (!records.length) return;
    setError(null);
    startTransition(async () => {
      const response = await fetch("/api/payouts/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: values.clientId,
          usdToThb: values.usdToThb,
          records,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        setError(payload?.error ?? "Import failed");
        return;
      }

      setRecords([]);
    });
  };

  return (
    <div className="space-y-6">
      <div
        {...getRootProps()}
        className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/40 px-6 py-12 text-center transition hover:border-foreground"
      >
        <input {...getInputProps()} />
        <p className="text-sm text-muted-foreground">
          {isDragActive ? "Drop the CSV here" : "Drag & drop payout CSV or click to browse"}
        </p>
      </div>

      <Form {...form}>
        <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="clientId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Client</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select client" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {clients.map((client) => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="usdToThb"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>USD to THB rate</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.0001"
                      value={field.value ?? ""}
                      onChange={(event) => field.onChange(event.target.value)}
                      placeholder="Required if THB missing"
                    />
                  </FormControl>
                  <FormMessage />
                  {requiresUsdRate ? (
                    <p className="text-xs text-muted-foreground">
                      This CSV contains USD only rows. Provide a conversion multiplier.
                    </p>
                  ) : null}
                </FormItem>
              )}
            />
          </div>

          {records.length > 0 ? (
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Source</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead>Gross USD</TableHead>
                    <TableHead>Gross THB</TableHead>
                    <TableHead>Reference</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.map((record, index) => (
                    <TableRow key={`${record.source}-${record.period}-${index}`}>
                      <TableCell>{record.source}</TableCell>
                      <TableCell>{record.period}</TableCell>
                      <TableCell>
                        {record.grossUSD != null ? record.grossUSD.toLocaleString() : <Badge variant="secondary">N/A</Badge>}
                      </TableCell>
                      <TableCell>
                        {record.grossTHB != null ? record.grossTHB.toLocaleString() : <Badge variant="outline">Pending</Badge>}
                      </TableCell>
                      <TableCell>{record.referenceId ?? "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No records parsed yet.
            </p>
          )}

          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          <Button type="submit" disabled={!canSubmit || isPending}>
            {isPending ? "Importing..." : `Import ${records.length} rows`}
          </Button>
        </form>
      </Form>
    </div>
  );
}
