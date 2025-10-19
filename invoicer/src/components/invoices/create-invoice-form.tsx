"use client";

import { useParams, useRouter } from "next/navigation";
import { useTransition, useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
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
import { Button } from "@/components/ui/button";

type ClientOption = {
  id: string;
  name: string;
  currencyPreference: string;
};

const schema = z.object({
  clientId: z.string().min(1),
  period: z.string().regex(/^\d{4}-\d{2}$/),
});

type FormValues = z.infer<typeof schema>;

type CreateInvoiceFormProps = {
  clients: ClientOption[];
  initialClientId?: string;
  initialPeriod?: string;
};

export function CreateInvoiceForm({
  clients,
  initialClientId,
  initialPeriod,
}: CreateInvoiceFormProps) {
  const router = useRouter();
  const params = useParams<{ locale: string }>();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      clientId: initialClientId ?? clients[0]?.id ?? "",
      period:
        initialPeriod ??
        `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`,
    },
  });

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      setError(null);
      const response = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        setError(payload?.error ?? "Failed to create invoice");
        return;
      }

      const data = await response.json();
      const locale = params?.locale ?? "en";
      router.push(`/${locale}/invoices/${data.invoice.id}`);
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                      {client.name} · {client.currencyPreference}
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
          name="period"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Period (YYYY-MM)</FormLabel>
              <FormControl>
                <Input placeholder="2024-01" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <Button type="submit" disabled={isPending}>
          {isPending ? "Generating..." : "Create invoice"}
        </Button>
      </form>
    </Form>
  );
}
