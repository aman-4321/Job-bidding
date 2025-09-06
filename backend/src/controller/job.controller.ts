import { Request, Response } from "express";
import { JobService } from "../services/job.service";
import {
  createJobSchema,
  updateJobSchema,
  assignJobSchema,
  getJobsQuerySchema,
} from "../zod/jobSchema";
import { UserRole } from "../../prisma/generated/prisma";

// Job Controllers

export const createJob = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== UserRole.CLIENT) {
      return res.status(403).json({
        message: "Only clients can create jobs",
      });
    }

    const { success, error, data } = createJobSchema.safeParse(req.body);
    if (!success) {
      return res.status(400).json({
        message: "Invalid inputs",
        error: error.flatten(),
      });
    }

    const jobData = {
      ...data,
      deadline: new Date(data.deadline),
      clientId: req.user.id,
    };

    const job = await JobService.createJob(jobData);

    return res.status(201).json({
      message: "Job created successfully",
      job,
    });
  } catch (err) {
    console.error("Create job error:", err);
    return res.status(500).json({
      message: "Error creating job",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};

export const getJobs = async (req: Request, res: Response) => {
  try {
    const { success, error, data } = getJobsQuerySchema.safeParse(req.query);
    if (!success) {
      return res.status(400).json({
        message: "Invalid query parameters",
        error: error.flatten(),
      });
    }

    const filters = {
      page: data.page,
      limit: data.limit,
      status: data.status,
      search: data.search,
      minBudget: data.minBudget,
      maxBudget: data.maxBudget,
    };

    const result = await JobService.getJobs(filters);

    return res.status(200).json({
      message: "Jobs retrieved successfully",
      ...result,
    });
  } catch (err) {
    console.error("Get jobs error:", err);
    return res.status(500).json({
      message: "Error retrieving jobs",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};

export const getJobById = async (req: Request, res: Response) => {
  try {
    const jobId = parseInt(req.params.id);
    if (isNaN(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    const includeBids =
      req.user?.role === UserRole.CLIENT || req.user?.role === UserRole.ADMIN;
    const job = await JobService.getJobById(jobId, includeBids);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    return res.status(200).json({
      message: "Job retrieved successfully",
      job,
    });
  } catch (err) {
    console.error("Get job by ID error:", err);
    return res.status(500).json({
      message: "Error retrieving job",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};

export const updateJob = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const jobId = parseInt(req.params.id);
    if (isNaN(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    const { success, error, data } = updateJobSchema.safeParse(req.body);
    if (!success) {
      return res.status(400).json({
        message: "Invalid inputs",
        error: error.flatten(),
      });
    }

    const updateData: any = { ...data };
    if (data.deadline) {
      updateData.deadline = new Date(data.deadline);
    }

    const job = await JobService.updateJob(
      jobId,
      updateData,
      req.user.id,
      req.user.role
    );

    return res.status(200).json({
      message: "Job updated successfully",
      job,
    });
  } catch (err: any) {
    console.error("Update job error:", err);

    if (err.message === "Job not found") {
      return res.status(404).json({ message: err.message });
    }
    if (err.message === "Unauthorized to update this job") {
      return res.status(403).json({ message: err.message });
    }
    if (err.message === "Cannot modify completed jobs") {
      return res.status(400).json({ message: err.message });
    }

    return res.status(500).json({
      message: "Error updating job",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};

export const deleteJob = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const jobId = parseInt(req.params.id);
    if (isNaN(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    await JobService.deleteJob(jobId, req.user.id, req.user.role);

    return res.status(200).json({
      message: "Job deleted successfully",
    });
  } catch (err: any) {
    console.error("Delete job error:", err);

    if (err.message === "Job not found") {
      return res.status(404).json({ message: err.message });
    }
    if (err.message === "Unauthorized to delete this job") {
      return res.status(403).json({ message: err.message });
    }
    if (err.message === "Cannot delete assigned or completed jobs") {
      return res.status(400).json({ message: err.message });
    }

    return res.status(500).json({
      message: "Error deleting job",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};

export const assignJob = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== UserRole.CLIENT) {
      return res.status(403).json({
        message: "Only clients can assign jobs",
      });
    }

    const jobId = parseInt(req.params.id);
    if (isNaN(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    const { success, error, data } = assignJobSchema.safeParse(req.body);
    if (!success) {
      return res.status(400).json({
        message: "Invalid inputs",
        error: error.flatten(),
      });
    }

    const job = await JobService.assignJob(
      jobId,
      data.freelancerId,
      req.user.id
    );

    return res.status(200).json({
      message: "Job assigned successfully",
      job,
    });
  } catch (err: any) {
    console.error("Assign job error:", err);

    if (err.message === "Job not found") {
      return res.status(404).json({ message: err.message });
    }
    if (err.message === "Unauthorized to assign this job") {
      return res.status(403).json({ message: err.message });
    }
    if (err.message === "Can only assign open jobs") {
      return res.status(400).json({ message: err.message });
    }
    if (err.message === "Job is already assigned") {
      return res.status(400).json({ message: err.message });
    }
    if (err.message === "Invalid freelancer") {
      return res.status(400).json({ message: err.message });
    }
    if (err.message === "Freelancer must have bid on this job to be assigned") {
      return res.status(400).json({ message: err.message });
    }

    return res.status(500).json({
      message: "Error assigning job",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};

export const completeJob = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== UserRole.FREELANCER) {
      return res.status(403).json({
        message: "Only freelancers can complete jobs",
      });
    }

    const jobId = parseInt(req.params.id);
    if (isNaN(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    const job = await JobService.completeJob(jobId, req.user.id);

    return res.status(200).json({
      message: "Job completed successfully",
      job,
    });
  } catch (err: any) {
    console.error("Complete job error:", err);

    if (err.message === "Job not found") {
      return res.status(404).json({ message: err.message });
    }
    if (err.message === "Only the assigned freelancer can complete this job") {
      return res.status(403).json({ message: err.message });
    }
    if (err.message === "Can only complete assigned jobs") {
      return res.status(400).json({ message: err.message });
    }

    return res.status(500).json({
      message: "Error completing job",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};

export const getClientJobs = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== UserRole.CLIENT) {
      return res.status(403).json({
        message: "Only clients can view their jobs",
      });
    }

    const { success, error, data } = getJobsQuerySchema.safeParse(req.query);
    if (!success) {
      return res.status(400).json({
        message: "Invalid query parameters",
        error: error.flatten(),
      });
    }

    const filters = {
      page: data.page,
      limit: data.limit,
      status: data.status,
      search: data.search,
      minBudget: data.minBudget,
      maxBudget: data.maxBudget,
    };

    const result = await JobService.getClientJobs(req.user.id, filters);

    return res.status(200).json({
      message: "Client jobs retrieved successfully",
      ...result,
    });
  } catch (err) {
    console.error("Get client jobs error:", err);
    return res.status(500).json({
      message: "Error retrieving client jobs",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};

export const getFreelancerJobs = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== UserRole.FREELANCER) {
      return res.status(403).json({
        message: "Only freelancers can view their assigned jobs",
      });
    }

    const { success, error, data } = getJobsQuerySchema.safeParse(req.query);
    if (!success) {
      return res.status(400).json({
        message: "Invalid query parameters",
        error: error.flatten(),
      });
    }

    const filters = {
      page: data.page,
      limit: data.limit,
      status: data.status,
      search: data.search,
      minBudget: data.minBudget,
      maxBudget: data.maxBudget,
    };

    const result = await JobService.getFreelancerJobs(req.user.id, filters);

    return res.status(200).json({
      message: "Freelancer jobs retrieved successfully",
      ...result,
    });
  } catch (err) {
    console.error("Get freelancer jobs error:", err);
    return res.status(500).json({
      message: "Error retrieving freelancer jobs",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};
