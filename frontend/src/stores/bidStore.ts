import { create } from "zustand";
import { Bid } from "@/lib/types";
import { axiosInstance } from "@/lib/axios";

interface BidState {
  bids: Bid[];
  isLoading: boolean;
  error: string | null;
  currentPage: number;
  totalPages: number;
  totalBids: number;

  // Actions
  fetchMyBids: (page?: number, limit?: number) => Promise<void>;
  fetchClientBids: (page?: number, limit?: number) => Promise<void>;
  updateBid: (
    bidId: number,
    data: { amount?: number; message?: string }
  ) => Promise<void>;
  deleteBid: (bidId: number) => Promise<void>;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearBids: () => void;
}

export const useBidStore = create<BidState>((set, get) => ({
  bids: [],
  isLoading: false,
  error: null,
  currentPage: 1,
  totalPages: 1,
  totalBids: 0,

  fetchMyBids: async (page = 1, limit = 12) => {
    try {
      set({ isLoading: true, error: null });

      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      const response = await axiosInstance.get(
        `/bids/freelancer/my-bids?${params}`
      );

      set({
        bids: response.data.bids || [],
        currentPage: page,
        totalPages: response.data.pagination?.pages || 1,
        totalBids: response.data.pagination?.total || 0,
        isLoading: false,
      });
    } catch (error: any) {
      console.error("Error fetching my bids:", error);
      set({
        error: error.response?.data?.message || "Failed to fetch bids",
        isLoading: false,
      });
    }
  },

  fetchClientBids: async (page = 1, limit = 12) => {
    try {
      set({ isLoading: true, error: null });

      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      const response = await axiosInstance.get(
        `/bids/client/my-job-bids?${params}`
      );

      set({
        bids: response.data.bids || [],
        currentPage: page,
        totalPages: response.data.pagination?.pages || 1,
        totalBids: response.data.pagination?.total || 0,
        isLoading: false,
      });
    } catch (error: any) {
      console.error("Error fetching client bids:", error);
      set({
        error: error.response?.data?.message || "Failed to fetch bids",
        isLoading: false,
      });
    }
  },

  updateBid: async (
    bidId: number,
    data: { amount?: number; message?: string }
  ) => {
    try {
      set({ isLoading: true, error: null });

      const response = await axiosInstance.put(`/bids/${bidId}`, data);

      // Update the bid in the local state
      const { bids } = get();
      const updatedBids = bids.map((bid) =>
        bid.id === bidId ? { ...bid, ...response.data.bid } : bid
      );

      set({
        bids: updatedBids,
        isLoading: false,
      });
    } catch (error: any) {
      console.error("Error updating bid:", error);
      set({
        error: error.response?.data?.message || "Failed to update bid",
        isLoading: false,
      });
      throw error;
    }
  },

  deleteBid: async (bidId: number) => {
    try {
      set({ isLoading: true, error: null });

      await axiosInstance.delete(`/bids/${bidId}`);

      // Remove the bid from local state
      const { bids } = get();
      const updatedBids = bids.filter((bid) => bid.id !== bidId);

      set({
        bids: updatedBids,
        totalBids: get().totalBids - 1,
        isLoading: false,
      });
    } catch (error: any) {
      console.error("Error deleting bid:", error);
      set({
        error: error.response?.data?.message || "Failed to delete bid",
        isLoading: false,
      });
      throw error;
    }
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },

  setError: (error: string | null) => {
    set({ error });
  },

  clearBids: () => {
    set({
      bids: [],
      currentPage: 1,
      totalPages: 1,
      totalBids: 0,
      error: null,
    });
  },
}));
