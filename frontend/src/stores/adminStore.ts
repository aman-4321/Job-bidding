import { create } from "zustand";
import { User, Job } from "@/lib/types";
import { axiosInstance } from "@/lib/axios";

interface AdminState {
  users: User[];
  jobs: Job[];
  isLoading: boolean;
  error: string | null;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  
  // Actions
  fetchAllUsers: (page?: number, limit?: number) => Promise<void>;
  fetchAllJobs: (page?: number, limit?: number) => Promise<void>;
  deleteUser: (userId: number) => Promise<void>;
  deleteJob: (jobId: number) => Promise<void>;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearData: () => void;
}

export const useAdminStore = create<AdminState>((set, get) => ({
  users: [],
  jobs: [],
  isLoading: false,
  error: null,
  currentPage: 1,
  totalPages: 1,
  totalItems: 0,

  fetchAllUsers: async (page = 1, limit = 12) => {
    try {
      set({ isLoading: true, error: null });
      
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      const response = await axiosInstance.get(`/admin/users?${params}`);
      
      set({
        users: response.data.users || [],
        currentPage: page,
        totalPages: response.data.pagination?.pages || 1,
        totalItems: response.data.pagination?.total || 0,
        isLoading: false,
      });
    } catch (error: any) {
      console.error("Error fetching users:", error);
      set({
        error: error.response?.data?.message || "Failed to fetch users",
        isLoading: false,
      });
    }
  },

  fetchAllJobs: async (page = 1, limit = 12) => {
    try {
      set({ isLoading: true, error: null });
      
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      const response = await axiosInstance.get(`/admin/jobs?${params}`);
      
      set({
        jobs: response.data.jobs || [],
        currentPage: page,
        totalPages: response.data.pagination?.pages || 1,
        totalItems: response.data.pagination?.total || 0,
        isLoading: false,
      });
    } catch (error: any) {
      console.error("Error fetching jobs:", error);
      set({
        error: error.response?.data?.message || "Failed to fetch jobs",
        isLoading: false,
      });
    }
  },

  deleteUser: async (userId: number) => {
    try {
      set({ isLoading: true, error: null });
      
      await axiosInstance.delete(`/admin/users/${userId}`);
      
      // Remove the user from local state
      const { users } = get();
      const updatedUsers = users.filter(user => user.id !== userId);
      
      set({
        users: updatedUsers,
        totalItems: get().totalItems - 1,
        isLoading: false,
      });
    } catch (error: any) {
      console.error("Error deleting user:", error);
      set({
        error: error.response?.data?.message || "Failed to delete user",
        isLoading: false,
      });
      throw error;
    }
  },

  deleteJob: async (jobId: number) => {
    try {
      set({ isLoading: true, error: null });
      
      await axiosInstance.delete(`/admin/jobs/${jobId}`);
      
      // Remove the job from local state
      const { jobs } = get();
      const updatedJobs = jobs.filter(job => job.id !== jobId);
      
      set({
        jobs: updatedJobs,
        totalItems: get().totalItems - 1,
        isLoading: false,
      });
    } catch (error: any) {
      console.error("Error deleting job:", error);
      set({
        error: error.response?.data?.message || "Failed to delete job",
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

  clearData: () => {
    set({
      users: [],
      jobs: [],
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
      error: null,
    });
  },
}));
