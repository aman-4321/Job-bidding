"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { useAdminStore } from "@/stores/adminStore";
import DashboardLayout from "../../dashboard/components/DashboardLayout";
import AdminJobCard from "../components/AdminJobCard";
import AdminFilters from "../components/AdminFilters";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Pagination from "../../jobs/components/Pagination";

interface AdminFiltersState {
  search: string;
  status: string;
  role: string;
  sortBy: string;
  sortOrder: string;
}

export default function AdminJobsPage() {
  const {
    user,
    isLoading: authLoading,
    isAuthenticated,
    checkAuth,
  } = useAuthStore();

  const {
    jobs,
    isLoading,
    error,
    currentPage,
    totalPages,
    totalItems,
    fetchAllJobs,
    deleteJob,
    setError,
  } = useAdminStore();

  const router = useRouter();

  const [filters, setFilters] = useState<AdminFiltersState>({
    search: "",
    status: "all",
    role: "all",
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const [deletingJob, setDeletingJob] = useState<number | null>(null);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/signin");
    } else if (!authLoading && isAuthenticated && user?.role !== "ADMIN") {
      router.push("/dashboard");
    }
  }, [authLoading, isAuthenticated, user, router]);

  useEffect(() => {
    if (isAuthenticated && user?.role === "ADMIN") {
      fetchAllJobs(currentPage);
    }
  }, [isAuthenticated, user, currentPage]);

  const handleFilterChange = (newFilters: Partial<AdminFiltersState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    // Note: Backend filtering would be implemented here
    // For now, we'll just update the local state
  };

  const handlePageChange = (page: number) => {
    fetchAllJobs(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteJob = async (jobId: number) => {
    try {
      setDeletingJob(jobId);
      await deleteJob(jobId);
    } catch (error) {
      console.error("Error deleting job:", error);
      alert("Failed to delete job. Please try again.");
    } finally {
      setDeletingJob(null);
    }
  };

  const handleViewJob = (jobId: number) => {
    router.push(`/jobs/${jobId}`);
  };

  const handleViewUsers = () => {
    router.push("/admin/users");
  };

  const handleBackToDashboard = () => {
    router.push("/dashboard");
  };

  // Get job statistics
  const jobStats = {
    total: jobs.length,
    open: jobs.filter((j) => j.status === "OPEN").length,
    assigned: jobs.filter((j) => j.status === "ASSIGNED").length,
    completed: jobs.filter((j) => j.status === "COMPLETED").length,
    cancelled: jobs.filter((j) => j.status === "CANCELLED").length,
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading jobs...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user || user.role !== "ADMIN") {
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
      title="Job Management"
      subtitle="Manage all system jobs"
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-medium text-gray-900">
              {totalItems} {totalItems === 1 ? "job" : "jobs"} in system
            </h3>
            <p className="text-sm text-gray-500">
              {filters.search && `Search results for "${filters.search}"`}
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleBackToDashboard} variant="outline">
              Dashboard
            </Button>
            <Button onClick={handleViewUsers} variant="outline">
              Manage Users
            </Button>
          </div>
        </div>

        {/* Job Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">
                  {jobStats.total}
                </p>
                <p className="text-sm text-gray-600">Total Jobs</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">
                  {jobStats.open}
                </p>
                <p className="text-sm text-gray-600">Open</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-yellow-600">
                  {jobStats.assigned}
                </p>
                <p className="text-sm text-gray-600">Assigned</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-600">
                  {jobStats.completed}
                </p>
                <p className="text-sm text-gray-600">Completed</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-red-600">
                  {jobStats.cancelled}
                </p>
                <p className="text-sm text-gray-600">Cancelled</p>
              </div>
            </CardContent>
          </Card>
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
            <AdminFilters
              filters={filters}
              onFilterChange={handleFilterChange}
              type="jobs"
            />
          </div>

          {/* Jobs Grid */}
          <div className="lg:col-span-3">
            {jobs.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <div className="text-gray-500">
                    <p className="text-lg font-medium mb-2">No jobs found</p>
                    <p className="text-sm">
                      {filters.search || filters.status
                        ? "Try adjusting your search criteria"
                        : "No jobs are available in the system"}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  {jobs.map((job) => (
                    <AdminJobCard
                      key={job.id}
                      job={job}
                      onDelete={handleDeleteJob}
                      onView={handleViewJob}
                    />
                  ))}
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
