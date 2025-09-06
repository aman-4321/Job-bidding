"use client";

import { Job } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface RecentJobsProps {
  jobs: Job[];
  userRole: "CLIENT" | "FREELANCER" | "ADMIN";
  title?: string;
}

export default function RecentJobs({
  jobs,
  userRole,
  title = "Recent Jobs",
}: RecentJobsProps) {
  const router = useRouter();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "OPEN":
        return "bg-green-100 text-green-800";
      case "ASSIGNED":
        return "bg-blue-100 text-blue-800";
      case "COMPLETED":
        return "bg-gray-100 text-gray-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const handleJobClick = (jobId: number) => {
    router.push(`/jobs/${jobId}`);
  };

  const handleViewAll = () => {
    if (userRole === "CLIENT") {
      router.push("/jobs/my-jobs");
    } else if (userRole === "FREELANCER") {
      router.push("/jobs");
    } else {
      router.push("/admin/jobs");
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{title}</CardTitle>
        <Button variant="outline" size="sm" onClick={handleViewAll}>
          View All
        </Button>
      </CardHeader>
      <CardContent>
        {jobs.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No jobs found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.slice(0, 5).map((job) => (
              <div
                key={job.id}
                className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                onClick={() => handleJobClick(job.id)}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-medium text-gray-900 line-clamp-1">
                    {job.title}
                  </h3>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                      job.status
                    )}`}
                  >
                    {job.status}
                  </span>
                </div>

                <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                  {job.description}
                </p>

                <div className="flex justify-between items-center text-sm text-gray-500">
                  <span>Budget: {formatCurrency(job.budget)}</span>
                  <span>Deadline: {formatDate(job.deadline)}</span>
                </div>

                {userRole === "ADMIN" && (
                  <div className="mt-2 text-xs text-gray-500">
                    Client: {job.client.name} | Created:{" "}
                    {formatDate(job.createdAt)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
