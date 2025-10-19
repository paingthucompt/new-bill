"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type InvoiceActionsProps = {
  invoiceId: string;
  defaultEmail?: string;
};

export function InvoiceActions({ invoiceId, defaultEmail }: InvoiceActionsProps) {
  const router = useRouter();
  const [email, setEmail] = useState(defaultEmail ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSend = () => {
    startTransition(async () => {
      setError(null);
      setMessage(null);
      const response = await fetch(`/api/invoices/${invoiceId}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: email }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        setError(payload?.error ?? "Failed to send email");
        return;
      }

      setMessage("Email sent successfully");
      router.refresh();
    });
  };

  const updateStatus = (status: string) => {
    startTransition(async () => {
      setError(null);
      setMessage(null);
      const response = await fetch(`/api/invoices/${invoiceId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        setError(payload?.error ?? "Failed to update status");
        return;
      }

      setMessage(`Marked as ${status}`);
      router.refresh();
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button asChild variant="outline">
          <a href={`/api/invoices/${invoiceId}/pdf`} target="_blank" rel="noreferrer">
            Download PDF
          </a>
        </Button>
        <Button variant="secondary" onClick={() => updateStatus("SENT") } disabled={isPending}>
          Mark as sent
        </Button>
        <Button onClick={() => updateStatus("PAID")} disabled={isPending}>
          Mark as paid
        </Button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Input
          placeholder="Client email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="sm:max-w-sm"
        />
        <Button onClick={handleSend} disabled={isPending || !email}>
          {isPending ? "Sending..." : "Send email"}
        </Button>
      </div>
      {message ? <p className="text-sm text-emerald-600">{message}</p> : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
