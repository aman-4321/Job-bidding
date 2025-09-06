import { z } from "zod";

export const createBidSchema = z.object({
  jobId: z.number().positive("Invalid job ID"),
  amount: z
    .number()
    .positive("Bid amount must be a positive number")
    .max(1000000, "Bid amount must be less than 1,000,000"),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(1000, "Message must be less than 1000 characters"),
});

export const updateBidSchema = z.object({
  amount: z
    .number()
    .positive("Bid amount must be a positive number")
    .max(1000000, "Bid amount must be less than 1,000,000")
    .optional(),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(1000, "Message must be less than 1000 characters")
    .optional(),
});

export const getBidsQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 1))
    .refine((val) => val > 0, "Page must be a positive number"),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 10))
    .refine((val) => val > 0 && val <= 50, "Limit must be between 1 and 50"),
  jobId: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : undefined))
    .refine((val) => val === undefined || val > 0, "Job ID must be positive"),
});
