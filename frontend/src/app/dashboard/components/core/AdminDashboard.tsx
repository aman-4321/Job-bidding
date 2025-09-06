"use client";

import { useEffect, useState } from "react";
import { User, Job, Bid, DashboardStats } from "@/lib/types";
import { axiosInstance } from "@/lib/axios";
import DashboardLayout from "../DashboardLayout";
import StatsCard from "../StatsCard";
import QuickActions from "../QuickActions";
import RecentJobs from "../RecentJobs";
import RecentBids from "../RecentBids";

interface AdminDashboardProps {
  user: User;
}

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const [stats, setStats] = useState<DashboardStats>({});
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);
  const [recentBids, setRecentBids] = useState<Bid[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);

      // Fetch all jobs
      const jobsResponse = await axiosInstance.get("/jobs?limit=10");
      setRecentJobs(jobsResponse.data.jobs || []);

      // Fetch all bids
      const bidsResponse = await axiosInstance.get("/bids?limit=10");
      setRecentBids(bidsResponse.data.bids || []);

      // Calculate stats from the data
      const jobs = jobsResponse.data.jobs || [];
      const bids = bidsResponse.data.bids || [];

      // For admin, we'll show system-wide stats
      setStats({
        totalJobs: jobs.length,
        activeJobs: jobs.filter(
          (job: Job) => job.status === "OPEN" || job.status === "ASSIGNED"
        ).length,
        completedJobs: jobs.filter((job: Job) => job.status === "COMPLETED")
          .length,
        totalBids: bids.length,
        pendingBids: bids.filter((bid: Bid) => bid.job.status === "OPEN")
          .length,
        // Note: User stats would need separate API endpoints
        totalUsers: 0, // Placeholder - would need /admin/users endpoint
        totalClients: 0, // Placeholder
        totalFreelancers: 0, // Placeholder
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const quickActions = [
    {
      title: "Manage Users",
      description: "View and manage all system users",
      href: "/admin/users",
    },
    {
      title: "Manage Jobs",
      description: "Oversee all jobs in the system",
      href: "/admin/jobs",
    },
    {
      title: "System Analytics",
      description: "View detailed system statistics",
      href: "/admin/analytics",
    },
  ];

  if (isLoading) {
    return (
      <DashboardLayout user={user} title="Admin Dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      user={user}
      title="Admin Dashboard"
      subtitle="System overview and management"
    >
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Jobs"
          value={stats.totalJobs || 0}
          description="All jobs in the system"
        />
        <StatsCard
          title="Active Jobs"
          value={stats.activeJobs || 0}
          description="Open and assigned jobs"
        />
        <StatsCard
          title="Total Bids"
          value={stats.totalBids || 0}
          description="All bids submitted"
        />
        <StatsCard
          title="Pending Bids"
          value={stats.pendingBids || 0}
          description="Awaiting client decisions"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <QuickActions actions={quickActions} />
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-2 space-y-6">
          <RecentJobs jobs={recentJobs} userRole="ADMIN" title="Recent Jobs" />
          <RecentBids bids={recentBids} userRole="ADMIN" title="Recent Bids" />
        </div>
      </div>
    </DashboardLayout>
  );
}
