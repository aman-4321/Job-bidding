import { Request, Response } from "express";
import { BidService } from "../services/bid.service";
import {
  createBidSchema,
  updateBidSchema,
  getBidsQuerySchema,
} from "../zod/bidSchema";
import { UserRole } from "../../prisma/generated/prisma";

export const createBid = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== UserRole.FREELANCER) {
      return res.status(403).json({
        message: "Only freelancers can create bids",
      });
    }

    const { success, error, data } = createBidSchema.safeParse(req.body);
    if (!success) {
      return res.status(400).json({
        message: "Invalid inputs",
        error: error.flatten(),
      });
    }

    const bidData = {
      ...data,
      freelancerId: req.user.id,
    };

    const bid = await BidService.createBid(bidData);

    return res.status(201).json({
      message: "Bid created successfully",
      bid,
    });
  } catch (err: any) {
    console.error("Create bid error:", err);

    if (err.message === "Job not found") {
      return res.status(404).json({ message: err.message });
    }
    if (err.message === "Can only bid on open jobs") {
      return res.status(400).json({ message: err.message });
    }
    if (err.message === "Cannot bid on your own job") {
      return res.status(400).json({ message: err.message });
    }
    if (err.message === "You have already bid on this job") {
      return res.status(409).json({ message: err.message });
    }

    return res.status(500).json({
      message: "Error creating bid",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};

export const getBids = async (req: Request, res: Response) => {
  try {
    const { success, error, data } = getBidsQuerySchema.safeParse(req.query);
    if (!success) {
      return res.status(400).json({
        message: "Invalid query parameters",
        error: error.flatten(),
      });
    }

    const filters = {
      page: data.page,
      limit: data.limit,
      jobId: data.jobId,
    };

    const result = await BidService.getBids(filters);

    return res.status(200).json({
      message: "Bids retrieved successfully",
      ...result,
    });
  } catch (err) {
    console.error("Get bids error:", err);
    return res.status(500).json({
      message: "Error retrieving bids",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};

export const getBidById = async (req: Request, res: Response) => {
  try {
    const bidId = parseInt(req.params.id);
    if (isNaN(bidId)) {
      return res.status(400).json({
        message: "Invalid bid ID",
      });
    }

    const bid = await BidService.getBidById(bidId);

    if (!bid) {
      return res.status(404).json({
        message: "Bid not found",
      });
    }

    return res.status(200).json({
      message: "Bid retrieved successfully",
      bid,
    });
  } catch (err) {
    console.error("Get bid by ID error:", err);
    return res.status(500).json({
      message: "Error retrieving bid",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};

export const updateBid = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const bidId = parseInt(req.params.id);
    if (isNaN(bidId)) {
      return res.status(400).json({
        message: "Invalid bid ID",
      });
    }

    const { success, error, data } = updateBidSchema.safeParse(req.body);
    if (!success) {
      return res.status(400).json({
        message: "Invalid inputs",
        error: error.flatten(),
      });
    }

    const bid = await BidService.updateBid(
      bidId,
      data,
      req.user.id,
      req.user.role
    );

    return res.status(200).json({
      message: "Bid updated successfully",
      bid,
    });
  } catch (err: any) {
    console.error("Update bid error:", err);

    if (err.message === "Bid not found") {
      return res.status(404).json({ message: err.message });
    }
    if (err.message === "Unauthorized to update this bid") {
      return res.status(403).json({ message: err.message });
    }
    if (err.message === "Can only update bids on open jobs") {
      return res.status(400).json({ message: err.message });
    }

    return res.status(500).json({
      message: "Error updating bid",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};

export const deleteBid = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const bidId = parseInt(req.params.id);
    if (isNaN(bidId)) {
      return res.status(400).json({
        message: "Invalid bid ID",
      });
    }

    await BidService.deleteBid(bidId, req.user.id, req.user.role);

    return res.status(200).json({
      message: "Bid deleted successfully",
    });
  } catch (err: any) {
    console.error("Delete bid error:", err);

    if (err.message === "Bid not found") {
      return res.status(404).json({ message: err.message });
    }
    if (err.message === "Unauthorized to delete this bid") {
      return res.status(403).json({ message: err.message });
    }
    if (err.message === "Can only delete bids on open jobs") {
      return res.status(400).json({ message: err.message });
    }

    return res.status(500).json({
      message: "Error deleting bid",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};

export const getJobBids = async (req: Request, res: Response) => {
  try {
    const jobId = parseInt(req.params.jobId);
    if (isNaN(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    const { success, error, data } = getBidsQuerySchema.safeParse(req.query);
    if (!success) {
      return res.status(400).json({
        message: "Invalid query parameters",
        error: error.flatten(),
      });
    }

    const filters = {
      page: data.page,
      limit: data.limit,
    };

    const result = await BidService.getJobBids(jobId, filters);

    return res.status(200).json({
      message: "Job bids retrieved successfully",
      ...result,
    });
  } catch (err) {
    console.error("Get job bids error:", err);
    return res.status(500).json({
      message: "Error retrieving job bids",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};

export const getFreelancerBids = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== UserRole.FREELANCER) {
      return res.status(403).json({
        message: "Only freelancers can view their bids",
      });
    }

    const { success, error, data } = getBidsQuerySchema.safeParse(req.query);
    if (!success) {
      return res.status(400).json({
        message: "Invalid query parameters",
        error: error.flatten(),
      });
    }

    const filters = {
      page: data.page,
      limit: data.limit,
    };

    const result = await BidService.getFreelancerBids(req.user.id, filters);

    return res.status(200).json({
      message: "Freelancer bids retrieved successfully",
      ...result,
    });
  } catch (err) {
    console.error("Get freelancer bids error:", err);
    return res.status(500).json({
      message: "Error retrieving freelancer bids",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};

export const getClientJobBids = async (req: Request, res: Response) => {
  try {
    if (!req.user || req.user.role !== UserRole.CLIENT) {
      return res.status(403).json({
        message: "Only clients can view bids on their jobs",
      });
    }

    const { success, error, data } = getBidsQuerySchema.safeParse(req.query);
    if (!success) {
      return res.status(400).json({
        message: "Invalid query parameters",
        error: error.flatten(),
      });
    }

    const filters = {
      page: data.page,
      limit: data.limit,
    };

    const result = await BidService.getClientJobBids(req.user.id, filters);

    return res.status(200).json({
      message: "Client job bids retrieved successfully",
      ...result,
    });
  } catch (err) {
    console.error("Get client job bids error:", err);
    return res.status(500).json({
      message: "Error retrieving client job bids",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};
