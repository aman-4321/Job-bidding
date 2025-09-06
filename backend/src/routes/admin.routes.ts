import express from "express";
import {
  getAllUsers,
  deleteUser,
  getAllJobs,
  deleteJob,
} from "../controller/admin.controller";
import { requireAdmin } from "../middleware/middleware";

export const adminRouter = express.Router();

// Admin-only routes
adminRouter.get("/users", requireAdmin, getAllUsers);
adminRouter.delete("/users/:id", requireAdmin, deleteUser);

adminRouter.get("/jobs", requireAdmin, getAllJobs);
adminRouter.delete("/jobs/:id", requireAdmin, deleteJob);
