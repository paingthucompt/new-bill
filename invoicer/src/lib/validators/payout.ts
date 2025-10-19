import { z } from "zod";

export const payoutRecordSchema = z.object({
  source: z.string().min(2),
  period: z.string().regex(/^\d{4}-\d{2}$/),
  referenceId: z.string().optional().nullable(),
  grossUSD: z.number().optional().nullable(),
  grossTHB: z.number().optional().nullable(),
});

export const payoutImportSchema = z.object({
  clientId: z.string().min(1),
  usdToThb: z.number().optional().nullable(),
  records: z.array(payoutRecordSchema).min(1),
});

export type PayoutImportPayload = z.infer<typeof payoutImportSchema>;
