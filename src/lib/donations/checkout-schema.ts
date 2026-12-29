import { z } from "zod";

export const donationCheckoutSchema = z.object({
  amount: z.number().int().min(100).max(10_000_000),
  donorName: z.string().trim().min(2).max(120),
  donorEmail: z.string().trim().email().max(200),
  frequency: z.enum(["once", "monthly"]).default("once"),
  projectId: z.string().max(80).optional(),
  showName: z.boolean().optional().default(false),
  wantsReceipt: z.boolean().optional().default(false),
  returnTo: z.enum(["site", "app"]).optional().default("site"),
});

export type DonationCheckoutInput = z.infer<typeof donationCheckoutSchema>;