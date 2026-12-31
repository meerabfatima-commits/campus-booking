import { z } from "zod";

export const loanSchema = z.object({
  resourceId: z.string().min(1, "Choose a piece of equipment."),
  quantity: z.coerce
    .number({ invalid_type_error: "Enter a quantity." })
    .int("Quantity must be a whole number.")
    .min(1, "Quantity must be at least 1."),
  dueDate: z
    .string()
    .min(1, "Choose a return date.")
    .refine((d) => d === "" || d >= new Date().toISOString().slice(0, 10), "Return date must be today or later."),
});

export type LoanInput = z.infer<typeof loanSchema>;
