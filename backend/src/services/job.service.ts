import { JobStatus, UserRole } from "../../prisma/generated/prisma";
import { prisma } from "../db";

export interface CreateJobData {
  title: string;
  description: string;
  budget: number;
  deadline: Date;
  clientId: number;
}

export interface UpdateJobData {
  title?: string;
  description?: string;
  budget?: number;
  deadline?: Date;
  status?: JobStatus;
}

export interface JobFilters {
  page: number;
  limit: number;
  status?: JobStatus;
  search?: string;
  minBudget?: number;
  maxBudget?: number;
  clientId?: number;
  assigneeId?: number;
}

export class JobService {
  // Create a new job
  static async createJob(data: CreateJobData) {
    // Validate deadline is in the future
    if (data.deadline <= new Date()) {
      throw new Error("Deadline must be in the future");
    }

    // Validate budget is reasonable
    if (data.budget <= 0 || data.budget > 1000000) {
      throw new Error("Budget must be between 1 and 1,000,000");
    }

    return await prisma.job.create({
      data,
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        bids: {
          include: {
            freelancer: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        _count: {
          select: {
            bids: true,
          },
        },
      },
    });
  }

  // Get jobs with filters and pagination
  static async getJobs(filters: JobFilters) {
    const {
      page,
      limit,
      status,
      search,
      minBudget,
      maxBudget,
      clientId,
      assigneeId,
    } = filters;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (status) where.status = status;
    if (clientId) where.clientId = clientId;
    if (assigneeId) where.assigneeId = assigneeId;
    if (minBudget !== undefined || maxBudget !== undefined) {
      where.budget = {};
      if (minBudget !== undefined) where.budget.gte = minBudget;
      if (maxBudget !== undefined) where.budget.lte = maxBudget;
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          client: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          assignee: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          _count: {
            select: {
              bids: true,
            },
          },
        },
      }),
      prisma.job.count({ where }),
    ]);

    return {
      jobs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  // Get a single job by ID
  static async getJobById(id: number, includeBids = false) {
    const include: any = {
      client: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      assignee: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    };

    if (includeBids) {
      include.bids = {
        include: {
          freelancer: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      };
    }

    return await prisma.job.findUnique({
      where: { id },
      include,
    });
  }

  // Update a job
  static async updateJob(
    id: number,
    data: UpdateJobData,
    userId: number,
    userRole: UserRole
  ) {
    // Check if user can update this job
    const job = await prisma.job.findUnique({
      where: { id },
      select: { clientId: true, status: true },
    });

    if (!job) {
      throw new Error("Job not found");
    }

    // Only client who posted the job or admin can update it
    if (userRole !== UserRole.ADMIN && job.clientId !== userId) {
      throw new Error("Unauthorized to update this job");
    }

    // Prevent updating completed jobs
    if (
      job.status === JobStatus.COMPLETED &&
      data.status !== JobStatus.COMPLETED
    ) {
      throw new Error("Cannot modify completed jobs");
    }

    return await prisma.job.update({
      where: { id },
      data,
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            bids: true,
          },
        },
      },
    });
  }

  // Assign a job to a freelancer
  static async assignJob(
    jobId: number,
    freelancerId: number,
    clientId: number
  ) {
    // Check if job exists and belongs to client
    const job = await prisma.job.findUnique({
      where: { id: jobId },
      select: { clientId: true, status: true, assigneeId: true },
    });

    if (!job) {
      throw new Error("Job not found");
    }

    if (job.clientId !== clientId) {
      throw new Error("Unauthorized to assign this job");
    }

    if (job.status !== JobStatus.OPEN) {
      throw new Error("Can only assign open jobs");
    }

    if (job.assigneeId) {
      throw new Error("Job is already assigned");
    }

    // Check if freelancer exists and has the right role
    const freelancer = await prisma.user.findUnique({
      where: { id: freelancerId },
      select: { role: true },
    });

    if (!freelancer || freelancer.role !== UserRole.FREELANCER) {
      throw new Error("Invalid freelancer");
    }

    // Check if freelancer has bid on this job
    const bid = await prisma.bid.findUnique({
      where: {
        jobId_freelancerId: {
          jobId,
          freelancerId,
        },
      },
    });

    if (!bid) {
      throw new Error("Freelancer must have bid on this job to be assigned");
    }

    return await prisma.job.update({
      where: { id: jobId },
      data: {
        assigneeId: freelancerId,
        status: JobStatus.ASSIGNED,
      },
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        bids: {
          include: {
            freelancer: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });
  }

  // Mark job as completed
  static async completeJob(jobId: number, freelancerId: number) {
    const job = await prisma.job.findUnique({
      where: { id: jobId },
      select: { assigneeId: true, status: true },
    });

    if (!job) {
      throw new Error("Job not found");
    }

    if (job.assigneeId !== freelancerId) {
      throw new Error("Only the assigned freelancer can complete this job");
    }

    if (job.status !== JobStatus.ASSIGNED) {
      throw new Error("Can only complete assigned jobs");
    }

    return await prisma.job.update({
      where: { id: jobId },
      data: { status: JobStatus.COMPLETED },
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  // Delete a job
  static async deleteJob(id: number, userId: number, userRole: UserRole) {
    const job = await prisma.job.findUnique({
      where: { id },
      select: { clientId: true, status: true },
    });

    if (!job) {
      throw new Error("Job not found");
    }

    // Only client who posted the job or admin can delete it
    if (userRole !== UserRole.ADMIN && job.clientId !== userId) {
      throw new Error("Unauthorized to delete this job");
    }

    // Prevent deleting assigned or completed jobs
    if (
      job.status === JobStatus.ASSIGNED ||
      job.status === JobStatus.COMPLETED
    ) {
      throw new Error("Cannot delete assigned or completed jobs");
    }

    return await prisma.job.delete({
      where: { id },
    });
  }

  // Get jobs posted by a client
  static async getClientJobs(
    clientId: number,
    filters: Omit<JobFilters, "clientId">
  ) {
    return this.getJobs({ ...filters, clientId });
  }

  // Get jobs assigned to a freelancer
  static async getFreelancerJobs(
    freelancerId: number,
    filters: Omit<JobFilters, "assigneeId">
  ) {
    return this.getJobs({ ...filters, assigneeId: freelancerId });
  }
}
