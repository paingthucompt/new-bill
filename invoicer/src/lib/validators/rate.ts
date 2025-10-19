import { z } from "zod";

export const exchangeRateSchema = z.object({
  asOfDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  thbToMmk: z.coerce.number().positive(),
});

export type ExchangeRateInput = z.infer<typeof exchangeRateSchema>;
