import { z } from "zod";
import { JobStatus } from "../../prisma/generated/prisma";

export const createJobSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be less than 100 characters"),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description must be less than 2000 characters"),
  budget: z
    .number()
    .positive("Budget must be a positive number")
    .max(1000000, "Budget must be less than 1,000,000"),
  deadline: z
    .string()
    .datetime("Invalid deadline format")
    .refine(
      (date) => new Date(date) > new Date(),
      "Deadline must be in the future"
    ),
});

export const updateJobSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be less than 100 characters")
    .optional(),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description must be less than 2000 characters")
    .optional(),
  budget: z
    .number()
    .positive("Budget must be a positive number")
    .max(1000000, "Budget must be less than 1,000,000")
    .optional(),
  deadline: z
    .string()
    .datetime("Invalid deadline format")
    .refine(
      (date) => new Date(date) > new Date(),
      "Deadline must be in the future"
    )
    .optional(),
  status: z.nativeEnum(JobStatus).optional(),
});

export const assignJobSchema = z.object({
  freelancerId: z.number().positive("Invalid freelancer ID"),
});

export const completeJobSchema = z.object({
  jobId: z.number().positive("Invalid job ID"),
});

export const getJobsQuerySchema = z.object({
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
  status: z.nativeEnum(JobStatus).optional(),
  search: z.string().optional(),
  minBudget: z
    .string()
    .optional()
    .transform((val) => (val ? parseFloat(val) : undefined))
    .refine(
      (val) => val === undefined || val >= 0,
      "Min budget must be non-negative"
    ),
  maxBudget: z
    .string()
    .optional()
    .transform((val) => (val ? parseFloat(val) : undefined))
    .refine(
      (val) => val === undefined || val >= 0,
      "Max budget must be non-negative"
    ),
});
