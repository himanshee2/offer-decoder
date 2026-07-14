import { z } from "zod";

// Auth
export const signupSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(200),
});

// Offers — rawText cap prevents someone pasting a 500-page PDF and blowing
// up our AI token budget / cost per request.
export const createOfferSchema = z.object({
  rawText: z.string().trim().min(20, "Paste more of the offer letter text").max(20000),
});
