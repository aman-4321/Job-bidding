import { Request, Response } from "express";
import { prisma } from "../db";

// Admin Controllers

export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 12;
    const skip = (page - 1) * limit;

    // Get total count
    const totalUsers = await prisma.user.count();

    // Get users with pagination
    const users = await prisma.user.findMany({
      skip,
      take: limit,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const totalPages = Math.ceil(totalUsers / limit);

    return res.status(200).json({
      message: "Users retrieved successfully",
      users,
      pagination: {
        page,
        limit,
        total: totalUsers,
        pages: totalPages,
      },
    });
  } catch (err) {
    console.error("Get all users error:", err);
    return res.status(500).json({
      message: "Error retrieving users",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const userId = parseInt(req.params.id);
    if (isNaN(userId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Prevent admin from deleting themselves
    if (req.user && req.user.id === userId) {
      return res.status(400).json({
        message: "Cannot delete your own account",
      });
    }

    // Delete user (this will cascade delete related records due to Prisma schema)
    await prisma.user.delete({
      where: { id: userId },
    });

    return res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (err) {
    console.error("Delete user error:", err);
    return res.status(500).json({
      message: "Error deleting user",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};

export const getAllJobs = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 12;
    const skip = (page - 1) * limit;

    // Get total count
    const totalJobs = await prisma.job.count();

    // Get jobs with pagination and related data
    const jobs = await prisma.job.findMany({
      skip,
      take: limit,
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
      orderBy: {
        createdAt: "desc",
      },
    });

    const totalPages = Math.ceil(totalJobs / limit);

    return res.status(200).json({
      message: "Jobs retrieved successfully",
      jobs,
      pagination: {
        page,
        limit,
        total: totalJobs,
        pages: totalPages,
      },
    });
  } catch (err) {
    console.error("Get all jobs error:", err);
    return res.status(500).json({
      message: "Error retrieving jobs",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};

export const deleteJob = async (req: Request, res: Response) => {
  try {
    const jobId = parseInt(req.params.id);
    if (isNaN(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    // Check if job exists
    const job = await prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    // Delete job (this will cascade delete related bids due to Prisma schema)
    await prisma.job.delete({
      where: { id: jobId },
    });

    return res.status(200).json({
      message: "Job deleted successfully",
    });
  } catch (err) {
    console.error("Delete job error:", err);
    return res.status(500).json({
      message: "Error deleting job",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};
