import { z } from "zod";

const email = z.string().trim().toLowerCase().email().max(254);

export const registerBody = z.object({
  fullName: z.string().trim().min(2).max(100),
  email,
  phone: z.string().trim().regex(/^\+?[0-9]{8,15}$/, "Invalid phone number"),
  password: z.string().min(8).max(72),
  role: z.enum(["BUYER", "SELLER"]).default("BUYER"),
  nationalId: z.string().trim().min(5).max(30).optional(),
});

export const loginBody = z.object({
  email,
  password: z.string().min(1).max(72),
});
