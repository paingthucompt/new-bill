import { Currency } from "@prisma/client";
import { z } from "zod";

export const clientSchema = z.object({
  name: z.string().min(2),
  phone: z.string().optional().or(z.literal("")),
  country: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  address: z.string().optional().or(z.literal("")),
  taxId: z.string().optional().or(z.literal("")),
  currencyPreference: z.nativeEnum(Currency),
  feePercent: z.coerce.number().min(0).max(100),
  fixedFeeTHB: z
    .union([z.coerce.number(), z.literal(""), z.null()])
    .transform((val) => (val === "" ? null : Number(val)))
    .pipe(z.number().nullable()),
  notes: z.string().optional().or(z.literal("")),
  active: z.boolean().optional(),
});

export type ClientInput = z.infer<typeof clientSchema>;
