import { z } from "zod";

// Auth schemas
export const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z
    .enum(["CLIENT", "FREELANCER", "ADMIN"])
    .refine((val) => val !== undefined, {
      message: "Please select a role",
    }),
});

export const signinSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

// Job schemas
export const createJobSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  budget: z
    .string()
    .min(1, "Budget is required")
    .refine(
      (val) => {
        const num = parseFloat(val);
        return !isNaN(num) && num > 0 && num <= 1000000;
      },
      {
        message: "Budget must be between $1 and $1,000,000",
      }
    ),
  deadline: z
    .string()
    .min(1, "Deadline is required")
    .refine(
      (val) => {
        const date = new Date(val);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return date > today;
      },
      {
        message: "Deadline must be in the future",
      }
    ),
});

export const updateJobSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").optional(),
  description: z
    .string()
    .min(20, "Description must be at least 20 characters")
    .optional(),
  budget: z
    .string()
    .optional()
    .refine(
      (val) => {
        if (!val) return true;
        const num = parseFloat(val);
        return !isNaN(num) && num > 0 && num <= 1000000;
      },
      {
        message: "Budget must be between $1 and $1,000,000",
      }
    ),
  deadline: z
    .string()
    .optional()
    .refine(
      (val) => {
        if (!val) return true;
        const date = new Date(val);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return date > today;
      },
      {
        message: "Deadline must be in the future",
      }
    ),
});

// Bid schemas
export const createBidSchema = z.object({
  amount: z
    .string()
    .min(1, "Amount is required")
    .refine(
      (val) => {
        const num = parseFloat(val);
        return !isNaN(num) && num > 0 && num <= 1000000;
      },
      {
        message: "Amount must be between $1 and $1,000,000",
      }
    ),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

// Inferred types
export type SignupFormData = z.infer<typeof signupSchema>;
export type SigninFormData = z.infer<typeof signinSchema>;
export type CreateJobFormData = z.infer<typeof createJobSchema>;
export type UpdateJobFormData = z.infer<typeof updateJobSchema>;
export type CreateBidFormData = z.infer<typeof createBidSchema>;
