import { z } from "zod";

export const invoiceCreateSchema = z.object({
  clientId: z.string().min(1),
  period: z.string().regex(/^\d{4}-\d{2}$/),
});

export type InvoiceCreateInput = z.infer<typeof invoiceCreateSchema>;
