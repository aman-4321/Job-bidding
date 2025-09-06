"use client";

import { useEffect, useState } from "react";
import { User, Job, Bid, DashboardStats } from "@/lib/types";
import { axiosInstance } from "@/lib/axios";
import DashboardLayout from "../DashboardLayout";
import StatsCard from "../StatsCard";
import QuickActions from "../QuickActions";
import RecentJobs from "../RecentJobs";
import RecentBids from "../RecentBids";

interface ClientDashboardProps {
  user: User;
}

export default function ClientDashboard({ user }: ClientDashboardProps) {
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

      // Fetch client's jobs
      const jobsResponse = await axiosInstance.get(
        "/jobs/client/my-jobs?limit=5"
      );
      setRecentJobs(jobsResponse.data.jobs || []);

      // Fetch bids for client's jobs
      const bidsResponse = await axiosInstance.get(
        "/bids/client/my-job-bids?limit=5"
      );
      setRecentBids(bidsResponse.data.bids || []);

      // Calculate stats from the data
      const jobs = jobsResponse.data.jobs || [];
      const bids = bidsResponse.data.bids || [];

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
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const quickActions = [
    {
      title: "Post New Job",
      description: "Create a new project for freelancers to bid on",
      href: "/jobs/create",
    },
    {
      title: "View All Jobs",
      description: "Manage your posted jobs and assignments",
      href: "/jobs/my-jobs",
    },
    {
      title: "Review Bids",
      description: "Check and respond to submitted bids",
      href: "/bids/review",
    },
  ];

  if (isLoading) {
    return (
      <DashboardLayout user={user} title="Client Dashboard">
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
      title="Client Dashboard"
      subtitle="Manage your projects and review freelancer bids"
    >
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Jobs"
          value={stats.totalJobs || 0}
          description="Jobs you've posted"
        />
        <StatsCard
          title="Active Jobs"
          value={stats.activeJobs || 0}
          description="Open and assigned jobs"
        />
        <StatsCard
          title="Completed Jobs"
          value={stats.completedJobs || 0}
          description="Successfully finished projects"
        />
        <StatsCard
          title="Total Bids"
          value={stats.totalBids || 0}
          description="Bids received on your jobs"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <QuickActions actions={quickActions} />
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-2 space-y-6">
          <RecentJobs jobs={recentJobs} userRole="CLIENT" />
          <RecentBids bids={recentBids} userRole="CLIENT" />
        </div>
      </div>
    </DashboardLayout>
  );
}
