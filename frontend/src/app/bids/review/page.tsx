"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { useBidStore } from "@/stores/bidStore";
import { Bid } from "@/lib/types";
import { axiosInstance } from "@/lib/axios";
import DashboardLayout from "../../dashboard/components/DashboardLayout";
import BidCard from "../components/BidCard";
import BidFilters from "../components/BidFilters";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Pagination from "../../jobs/components/Pagination";

interface BidFiltersState {
  search: string;
  status: string;
  sortBy: string;
  sortOrder: string;
}

export default function BidReviewPage() {
  const {
    user,
    isLoading: authLoading,
    isAuthenticated,
    checkAuth,
  } = useAuthStore();

  const {
    bids,
    isLoading,
    error,
    currentPage,
    totalPages,
    totalBids,
    fetchClientBids,
    setError,
  } = useBidStore();

  const router = useRouter();

  const [filters, setFilters] = useState<BidFiltersState>({
    search: "",
    status: "all",
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const [assigningJob, setAssigningJob] = useState<number | null>(null);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/signin");
    } else if (!authLoading && isAuthenticated && user?.role !== "CLIENT") {
      router.push("/dashboard");
    }
  }, [authLoading, isAuthenticated, user, router]);

  useEffect(() => {
    if (isAuthenticated && user?.role === "CLIENT") {
      fetchClientBids(currentPage);
    }
  }, [isAuthenticated, user, currentPage]);

  const handleFilterChange = (newFilters: Partial<BidFiltersState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    // Note: Backend filtering would be implemented here
    // For now, we'll just update the local state
  };

  const handlePageChange = (page: number) => {
    fetchClientBids(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAssignJob = async (freelancerId: number) => {
    // Find the job for this freelancer's bid
    const bid = bids.find((b) => b.freelancerId === freelancerId);
    if (!bid) return;

    if (
      !confirm(
        `Are you sure you want to assign this job to ${bid.freelancer.name}?`
      )
    ) {
      return;
    }

    try {
      setAssigningJob(bid.job.id);
      await axiosInstance.post(`/jobs/${bid.job.id}/assign`, {
        freelancerId: freelancerId,
      });

      // Refresh the bids list
      await fetchClientBids(currentPage);
    } catch (error: any) {
      console.error("Error assigning job:", error);
      alert(
        error.response?.data?.message ||
          "Failed to assign job. Please try again."
      );
    } finally {
      setAssigningJob(null);
    }
  };

  const handleViewJob = (jobId: number) => {
    router.push(`/jobs/${jobId}`);
  };

  const handleCreateJob = () => {
    router.push("/jobs/create");
  };

  const handleViewMyJobs = () => {
    router.push("/jobs/my-jobs");
  };

  // Group bids by job for better organization
  const bidsByJob = bids.reduce((acc, bid) => {
    const jobId = bid.job.id;
    if (!acc[jobId]) {
      acc[jobId] = {
        job: bid.job,
        bids: [],
      };
    }
    acc[jobId].bids.push(bid);
    return acc;
  }, {} as Record<number, { job: Bid["job"]; bids: Bid[] }>);

  const getJobStatusBadge = (status: string) => {
    switch (status) {
      case "OPEN":
        return (
          <Badge variant="outline" className="bg-blue-50 text-blue-700">
            Open
          </Badge>
        );
      case "ASSIGNED":
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700">
            Assigned
          </Badge>
        );
      case "COMPLETED":
        return (
          <Badge variant="outline" className="bg-gray-50 text-gray-700">
            Completed
          </Badge>
        );
      case "CANCELLED":
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700">
            Cancelled
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading bids...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user || user.role !== "CLIENT") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout
      user={user}
      title="Bid Review"
      subtitle="Review and manage bids on your jobs"
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-medium text-gray-900">
              {totalBids} {totalBids === 1 ? "bid" : "bids"} received
            </h3>
            <p className="text-sm text-gray-500">
              {filters.search && `Search results for "${filters.search}"`}
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleViewMyJobs} variant="outline">
              My Jobs
            </Button>
            <Button
              onClick={handleCreateJob}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Post New Job
            </Button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <p className="text-red-600">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setError(null)}
                className="mt-2"
              >
                Dismiss
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <BidFilters
              filters={filters}
              onFilterChange={handleFilterChange}
              userRole="CLIENT"
            />
          </div>

          {/* Bids Content */}
          <div className="lg:col-span-3">
            {bids.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <div className="text-gray-500">
                    <p className="text-lg font-medium mb-2">No bids received</p>
                    <p className="text-sm mb-4">
                      {filters.search || filters.status
                        ? "Try adjusting your search criteria"
                        : "You haven't received any bids yet"}
                    </p>
                    {!filters.search && !filters.status && (
                      <Button
                        onClick={handleCreateJob}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        Post Your First Job
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Bids grouped by job */}
                <div className="space-y-6 mb-8">
                  {Object.entries(bidsByJob).map(
                    ([jobId, { job, bids: jobBids }]) => (
                      <Card key={jobId} className="overflow-hidden">
                        <div className="bg-gray-50 px-6 py-4 border-b">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-semibold text-lg text-gray-900">
                                {job.title}
                              </h4>
                              <p className="text-sm text-gray-600">
                                Budget: ${job.budget}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              {getJobStatusBadge(job.status)}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewJob(job.id)}
                              >
                                View Job
                              </Button>
                            </div>
                          </div>
                        </div>

                        <div className="p-6">
                          <div className="mb-4">
                            <h5 className="font-medium text-gray-900 mb-2">
                              {jobBids.length}{" "}
                              {jobBids.length === 1 ? "bid" : "bids"} received
                            </h5>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {jobBids.map((bid) => (
                              <div
                                key={bid.id}
                                className="border rounded-lg p-4"
                              >
                                <div className="flex justify-between items-start mb-3">
                                  <div>
                                    <h6 className="font-medium text-gray-900">
                                      {bid.freelancer.name}
                                    </h6>
                                    <p className="text-sm text-gray-600">
                                      {bid.freelancer.email}
                                    </p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-lg font-bold text-green-600">
                                      ${bid.amount}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      {new Date(
                                        bid.createdAt
                                      ).toLocaleDateString()}
                                    </p>
                                  </div>
                                </div>

                                <p className="text-sm text-gray-600 mb-4 bg-gray-50 p-2 rounded">
                                  {bid.message}
                                </p>

                                {job.status === "OPEN" && (
                                  <Button
                                    size="sm"
                                    onClick={() =>
                                      handleAssignJob(bid.freelancerId)
                                    }
                                    disabled={assigningJob === job.id}
                                    className="w-full bg-green-600 hover:bg-green-700"
                                  >
                                    {assigningJob === job.id
                                      ? "Assigning..."
                                      : "Assign Job"}
                                  </Button>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </Card>
                    )
                  )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
