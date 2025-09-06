import { UserRole } from "../../prisma/generated/prisma";
import { prisma } from "../db";

export interface CreateBidData {
  jobId: number;
  freelancerId: number;
  amount: number;
  message: string;
}

export interface UpdateBidData {
  amount?: number;
  message?: string;
}

export interface BidFilters {
  page: number;
  limit: number;
  jobId?: number;
  freelancerId?: number;
}

export class BidService {
  // Create a new bid
  static async createBid(data: CreateBidData) {
    // Validate bid amount is reasonable
    if (data.amount <= 0 || data.amount > 1000000) {
      throw new Error("Bid amount must be between 1 and 1,000,000");
    }

    // Check if job exists and is open
    const job = await prisma.job.findUnique({
      where: { id: data.jobId },
      select: { status: true, clientId: true },
    });

    if (!job) {
      throw new Error("Job not found");
    }

    if (job.status !== "OPEN") {
      throw new Error("Can only bid on open jobs");
    }

    // Check if freelancer is trying to bid on their own job (if they're also a client)
    if (job.clientId === data.freelancerId) {
      throw new Error("Cannot bid on your own job");
    }

    // Check if freelancer already has a bid on this job
    const existingBid = await prisma.bid.findUnique({
      where: {
        jobId_freelancerId: {
          jobId: data.jobId,
          freelancerId: data.freelancerId,
        },
      },
    });

    if (existingBid) {
      throw new Error("You have already bid on this job");
    }

    return await prisma.bid.create({
      data,
      include: {
        job: {
          select: {
            id: true,
            title: true,
            budget: true,
            status: true,
            client: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        freelancer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  // Get bids with filters and pagination
  static async getBids(filters: BidFilters) {
    const { page, limit, jobId, freelancerId } = filters;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (jobId) where.jobId = jobId;
    if (freelancerId) where.freelancerId = freelancerId;

    const [bids, total] = await Promise.all([
      prisma.bid.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          job: {
            select: {
              id: true,
              title: true,
              budget: true,
              status: true,
              client: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          },
          freelancer: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.bid.count({ where }),
    ]);

    return {
      bids,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  // Get a single bid by ID
  static async getBidById(id: number) {
    return await prisma.bid.findUnique({
      where: { id },
      include: {
        job: {
          select: {
            id: true,
            title: true,
            budget: true,
            status: true,
            client: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        freelancer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  // Update a bid
  static async updateBid(
    id: number,
    data: UpdateBidData,
    userId: number,
    userRole: UserRole
  ) {
    const bid = await prisma.bid.findUnique({
      where: { id },
      select: { freelancerId: true, job: { select: { status: true } } },
    });

    if (!bid) {
      throw new Error("Bid not found");
    }

    // Only the freelancer who made the bid can update it
    if (userRole !== UserRole.ADMIN && bid.freelancerId !== userId) {
      throw new Error("Unauthorized to update this bid");
    }

    // Can only update bids on open jobs
    if (bid.job.status !== "OPEN") {
      throw new Error("Can only update bids on open jobs");
    }

    return await prisma.bid.update({
      where: { id },
      data,
      include: {
        job: {
          select: {
            id: true,
            title: true,
            budget: true,
            status: true,
            client: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        freelancer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  // Delete a bid
  static async deleteBid(id: number, userId: number, userRole: UserRole) {
    const bid = await prisma.bid.findUnique({
      where: { id },
      select: { freelancerId: true, job: { select: { status: true } } },
    });

    if (!bid) {
      throw new Error("Bid not found");
    }

    // Only the freelancer who made the bid or admin can delete it
    if (userRole !== UserRole.ADMIN && bid.freelancerId !== userId) {
      throw new Error("Unauthorized to delete this bid");
    }

    // Can only delete bids on open jobs
    if (bid.job.status !== "OPEN") {
      throw new Error("Can only delete bids on open jobs");
    }

    return await prisma.bid.delete({
      where: { id },
    });
  }

  // Get bids for a specific job
  static async getJobBids(jobId: number, filters: Omit<BidFilters, "jobId">) {
    return this.getBids({ ...filters, jobId });
  }

  // Get bids by a specific freelancer
  static async getFreelancerBids(
    freelancerId: number,
    filters: Omit<BidFilters, "freelancerId">
  ) {
    return this.getBids({ ...filters, freelancerId });
  }

  // Get bids for jobs posted by a client
  static async getClientJobBids(
    clientId: number,
    filters: Omit<BidFilters, "jobId">
  ) {
    const { page, limit } = filters;
    const skip = (page - 1) * limit;

    const [bids, total] = await Promise.all([
      prisma.bid.findMany({
        where: {
          job: {
            clientId: clientId,
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          job: {
            select: {
              id: true,
              title: true,
              budget: true,
              status: true,
              client: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          },
          freelancer: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.bid.count({
        where: {
          job: {
            clientId: clientId,
          },
        },
      }),
    ]);

    return {
      bids,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }
}
