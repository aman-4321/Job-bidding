"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { Job, Bid } from "@/lib/types";
import { axiosInstance } from "@/lib/axios";
import DashboardLayout from "../../dashboard/components/DashboardLayout";
import JobDetails from "./components/JobDetails";
import BidForm from "./components/BidForm";
import BidList from "./components/BidList";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function JobDetailsPage() {
  const {
    user,
    isLoading: authLoading,
    isAuthenticated,
    checkAuth,
  } = useAuthStore();
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;

  const [job, setJob] = useState<Job | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showBidForm, setShowBidForm] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/signin");
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated && jobId) {
      fetchJobDetails();
    }
  }, [isAuthenticated, jobId]);

  const fetchJobDetails = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Fetch job details
      const jobResponse = await axiosInstance.get(`/jobs/${jobId}`);
      setJob(jobResponse.data.job);

      // Fetch bids for this job
      const bidsResponse = await axiosInstance.get(`/bids/job/${jobId}`);
      setBids(bidsResponse.data.bids || []);
    } catch (error: any) {
      console.error("Error fetching job details:", error);
      if (error.response?.status === 404) {
        setError("Job not found");
      } else {
        setError("Failed to load job details");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleBidSubmit = async (bidData: {
    amount: number;
    message: string;
  }) => {
    try {
      setRefreshing(true);
      await axiosInstance.post("/bids", {
        jobId: parseInt(jobId),
        amount: bidData.amount,
        message: bidData.message,
      });

      // Refresh job details and bids
      await fetchJobDetails();
      setShowBidForm(false);
    } catch (error: any) {
      console.error("Error submitting bid:", error);
      throw error; // Let the form handle the error
    } finally {
      setRefreshing(false);
    }
  };

  const handleAssignJob = async (freelancerId: number) => {
    try {
      setRefreshing(true);
      await axiosInstance.post(`/jobs/${jobId}/assign`, { freelancerId });

      // Refresh job details
      await fetchJobDetails();
    } catch (error: any) {
      console.error("Error assigning job:", error);
      alert("Failed to assign job. Please try again.");
    } finally {
      setRefreshing(false);
    }
  };

  const handleCompleteJob = async () => {
    try {
      setRefreshing(true);
      await axiosInstance.post(`/jobs/${jobId}/complete`);

      // Refresh job details
      await fetchJobDetails();
    } catch (error: any) {
      console.error("Error completing job:", error);
      alert("Failed to complete job. Please try again.");
    } finally {
      setRefreshing(false);
    }
  };

  const handleEditJob = () => {
    router.push(`/jobs/${jobId}/edit`);
  };

  const handleDeleteJob = async () => {
    if (
      !confirm(
        "Are you sure you want to delete this job? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      setRefreshing(true);
      await axiosInstance.delete(`/jobs/${jobId}`);
      router.push("/jobs");
    } catch (error: any) {
      console.error("Error deleting job:", error);
      alert("Failed to delete job. Please try again.");
    } finally {
      setRefreshing(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading job details...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Redirecting to sign in...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <DashboardLayout user={user} title="Job Not Found">
        <Card>
          <CardContent className="text-center py-12">
            <div className="text-red-500">
              <p className="text-lg font-medium mb-2">{error}</p>
              <Button
                variant="outline"
                onClick={() => router.push("/jobs")}
                className="mt-4"
              >
                Back to Jobs
              </Button>
            </div>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  if (!job) {
    return (
      <DashboardLayout user={user} title="Loading...">
        <div className="text-center py-12">
          <p className="text-gray-600">Loading job details...</p>
        </div>
      </DashboardLayout>
    );
  }

  const canBid = user.role === "FREELANCER" && job.status === "OPEN";
  const canManage = user.role === "CLIENT" && job.clientId === user.id;
  const canComplete =
    user.role === "FREELANCER" &&
    job.assigneeId === user.id &&
    job.status === "ASSIGNED";
  const isAssignedToMe =
    user.role === "FREELANCER" && job.assigneeId === user.id;

  return (
    <DashboardLayout
      user={user}
      title={job.title}
      subtitle={`Posted by ${job.client.name}`}
    >
      <div className="space-y-6">
        {/* Job Details */}
        <JobDetails
          job={job}
          user={user}
          onEdit={handleEditJob}
          onDelete={handleDeleteJob}
          canManage={canManage}
        />

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-4">
          {canBid && (
            <Button
              onClick={() => setShowBidForm(!showBidForm)}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {showBidForm ? "Cancel Bid" : "Place Bid"}
            </Button>
          )}

          {canComplete && (
            <Button
              onClick={handleCompleteJob}
              disabled={refreshing}
              className="bg-green-600 hover:bg-green-700"
            >
              {refreshing ? "Completing..." : "Mark as Complete"}
            </Button>
          )}

          {canManage && (
            <>
              <Button variant="outline" onClick={handleEditJob}>
                Edit Job
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteJob}
                disabled={refreshing}
              >
                {refreshing ? "Deleting..." : "Delete Job"}
              </Button>
            </>
          )}
        </div>

        {/* Bid Form */}
        {showBidForm && canBid && (
          <BidForm
            job={job}
            onSubmit={handleBidSubmit}
            onCancel={() => setShowBidForm(false)}
            isLoading={refreshing}
          />
        )}

        {/* Bids List */}
        <BidList
          bids={bids}
          job={job}
          user={user}
          onAssign={handleAssignJob}
          canManage={canManage}
          isAssignedToMe={isAssignedToMe}
        />
      </div>
    </DashboardLayout>
  );
}
