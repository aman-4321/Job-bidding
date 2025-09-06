"use client";

import { useEffect, useState } from "react";
import { User, Job, Bid, DashboardStats } from "@/lib/types";
import { axiosInstance } from "@/lib/axios";
import DashboardLayout from "../DashboardLayout";
import StatsCard from "../StatsCard";
import QuickActions from "../QuickActions";
import RecentJobs from "../RecentJobs";
import RecentBids from "../RecentBids";

interface FreelancerDashboardProps {
  user: User;
}

export default function FreelancerDashboard({
  user,
}: FreelancerDashboardProps) {
  const [stats, setStats] = useState<DashboardStats>({});
  const [availableJobs, setAvailableJobs] = useState<Job[]>([]);
  const [myBids, setMyBids] = useState<Bid[]>([]);
  const [assignedJobs, setAssignedJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);

      // Fetch available jobs
      const jobsResponse = await axiosInstance.get("/jobs?limit=5&status=OPEN");
      setAvailableJobs(jobsResponse.data.jobs || []);

      // Fetch freelancer's bids
      const bidsResponse = await axiosInstance.get(
        "/bids/freelancer/my-bids?limit=5"
      );
      setMyBids(bidsResponse.data.bids || []);

      // Fetch assigned jobs
      const assignedResponse = await axiosInstance.get(
        "/jobs/freelancer/my-jobs?limit=5"
      );
      setAssignedJobs(assignedResponse.data.jobs || []);

      // Calculate stats from the data
      const bids = bidsResponse.data.bids || [];
      const assigned = assignedResponse.data.jobs || [];

      setStats({
        totalBids: bids.length,
        pendingBids: bids.filter((bid: Bid) => bid.job.status === "OPEN")
          .length,
        acceptedBids: bids.filter((bid: Bid) => bid.job.status === "ASSIGNED")
          .length,
        activeJobs: assigned.filter((job: Job) => job.status === "ASSIGNED")
          .length,
        completedJobs: assigned.filter((job: Job) => job.status === "COMPLETED")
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
      title: "Browse Jobs",
      description: "Find new projects to bid on",
      href: "/jobs",
    },
    {
      title: "My Bids",
      description: "Track your submitted bids",
      href: "/bids/my-bids",
    },
    {
      title: "Assigned Jobs",
      description: "View and manage your assigned projects",
      href: "/jobs/assigned",
    },
  ];

  if (isLoading) {
    return (
      <DashboardLayout user={user} title="Freelancer Dashboard">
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
      title="Freelancer Dashboard"
      subtitle="Find projects, manage bids, and track your work"
    >
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Bids"
          value={stats.totalBids || 0}
          description="Bids you've submitted"
        />
        <StatsCard
          title="Pending Bids"
          value={stats.pendingBids || 0}
          description="Awaiting client decision"
        />
        <StatsCard
          title="Active Jobs"
          value={stats.activeJobs || 0}
          description="Currently assigned projects"
        />
        <StatsCard
          title="Completed Jobs"
          value={stats.completedJobs || 0}
          description="Successfully finished projects"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <QuickActions actions={quickActions} />
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-2 space-y-6">
          <RecentJobs
            jobs={availableJobs}
            userRole="FREELANCER"
            title="Available Jobs"
          />
          <RecentBids
            bids={myBids}
            userRole="FREELANCER"
            title="My Recent Bids"
          />
          {assignedJobs.length > 0 && (
            <RecentJobs
              jobs={assignedJobs}
              userRole="FREELANCER"
              title="My Assigned Jobs"
            />
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
