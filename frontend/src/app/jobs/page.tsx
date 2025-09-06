"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { Job } from "@/lib/types";
import { axiosInstance } from "@/lib/axios";
import DashboardLayout from "../dashboard/components/DashboardLayout";
import JobCard from "./components/JobCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Pagination from "./components/Pagination";
import JobFilters from "./components/JobFilters";

interface JobFiltersState {
  search: string;
  status: string;
  minBudget: string;
  maxBudget: string;
  sortBy: string;
  sortOrder: string;
}

export default function JobsPage() {
  const {
    user,
    isLoading: authLoading,
    isAuthenticated,
    checkAuth,
  } = useAuthStore();
  const router = useRouter();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalJobs, setTotalJobs] = useState(0);
  const [filters, setFilters] = useState<JobFiltersState>({
    search: "",
    status: "all",
    minBudget: "",
    maxBudget: "",
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/signin");
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchJobs();
    }
  }, [currentPage, filters, isAuthenticated]);

  const fetchJobs = async () => {
    try {
      setIsLoading(true);

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: "12",
        ...(filters.search && { search: filters.search }),
        ...(filters.status &&
          filters.status !== "all" && { status: filters.status }),
        ...(filters.minBudget && { minBudget: filters.minBudget }),
        ...(filters.maxBudget && { maxBudget: filters.maxBudget }),
        ...(filters.sortBy && { sortBy: filters.sortBy }),
        ...(filters.sortOrder && { sortOrder: filters.sortOrder }),
      });

      const response = await axiosInstance.get(`/jobs?${params}`);

      setJobs(response.data.jobs || []);
      setTotalPages(response.data.pagination?.pages || 1);
      setTotalJobs(response.data.pagination?.total || 0);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      setJobs([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (newFilters: Partial<JobFiltersState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setCurrentPage(1); // Reset to first page when filters change
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCreateJob = () => {
    if (user?.role === "CLIENT") {
      router.push("/jobs/create");
    }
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

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Redirecting to sign in...</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout
      user={user}
      title="Job Listings"
      subtitle="Find and apply to freelance projects"
    >
      <div className="space-y-6">
        {/* Header with Create Job Button for Clients */}
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-medium text-gray-900">
              {totalJobs} {totalJobs === 1 ? "job" : "jobs"} found
            </h3>
            <p className="text-sm text-gray-500">
              {filters.search && `Search results for "${filters.search}"`}
            </p>
          </div>
          {user.role === "CLIENT" && (
            <Button
              onClick={handleCreateJob}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Post New Job
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <JobFilters
              filters={filters}
              onFilterChange={handleFilterChange}
              userRole={user.role}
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
                      {filters.search ||
                      filters.status ||
                      filters.minBudget ||
                      filters.maxBudget
                        ? "Try adjusting your search criteria"
                        : "No jobs are currently available"}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  {jobs.map((job) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      userRole={user.role}
                      onJobClick={(jobId) => router.push(`/jobs/${jobId}`)}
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
