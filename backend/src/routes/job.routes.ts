import express from "express";
import {
  assignJob,
  completeJob,
  createJob,
  deleteJob,
  getClientJobs,
  getFreelancerJobs,
  getJobById,
  getJobs,
  updateJob,
} from "../controller/job.controller";
import {
  createBid,
  deleteBid,
  getBidById,
  getBids,
  getClientJobBids,
  getFreelancerBids,
  getJobBids,
  updateBid,
} from "../controller/bid.controller";
import {
  requireAuth,
  requireClient,
  requireFreelancer,
  requireAdmin,
} from "../middleware/middleware";

export const jobRouter = express.Router();
export const bidRouter = express.Router();

// Job Routes

// Public routes (authentication required but any role)
jobRouter.get("/", requireAuth, getJobs);
jobRouter.get("/:id", requireAuth, getJobById);

// Client-only routes
jobRouter.post("/", requireClient, createJob);
jobRouter.get("/client/my-jobs", requireClient, getClientJobs);
jobRouter.put("/:id", requireAuth, updateJob); // Client can update their own jobs
jobRouter.delete("/:id", requireAuth, deleteJob); // Client can delete their own jobs
jobRouter.post("/:id/assign", requireClient, assignJob);

// Freelancer-only routes
jobRouter.get("/freelancer/my-jobs", requireFreelancer, getFreelancerJobs);
jobRouter.post("/:id/complete", requireFreelancer, completeJob);

// Admin routes (can be added later if needed)
// jobRouter.get("/admin/all", requireAdmin, getAllJobs);

// Bid Routes

// Public routes (authentication required)
bidRouter.get("/", requireAuth, getBids);
bidRouter.get("/:id", requireAuth, getBidById);

// Freelancer-only routes
bidRouter.post("/", requireFreelancer, createBid);
bidRouter.get("/freelancer/my-bids", requireFreelancer, getFreelancerBids);
bidRouter.put("/:id", requireAuth, updateBid); // Freelancer can update their own bids
bidRouter.delete("/:id", requireAuth, deleteBid); // Freelancer can delete their own bids

// Client-only routes
bidRouter.get("/client/my-job-bids", requireClient, getClientJobBids);

// Job-specific bid routes
bidRouter.get("/job/:jobId", requireAuth, getJobBids);
