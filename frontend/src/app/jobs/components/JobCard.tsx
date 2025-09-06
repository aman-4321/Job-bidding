"use client";

import { Job } from "@/lib/types";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface JobCardProps {
  job: Job;
  userRole: "CLIENT" | "FREELANCER" | "ADMIN";
  onJobClick: (jobId: number) => void;
}

export default function JobCard({ job, userRole, onJobClick }: JobCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "OPEN":
        return "bg-green-100 text-green-800 border-green-200";
      case "ASSIGNED":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "COMPLETED":
        return "bg-gray-100 text-gray-800 border-gray-200";
      case "CANCELLED":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getDaysUntilDeadline = (deadline: string) => {
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysUntilDeadline = getDaysUntilDeadline(job.deadline);
  const isUrgent = daysUntilDeadline <= 3 && daysUntilDeadline >= 0;
  const isOverdue = daysUntilDeadline < 0;

  const getDeadlineColor = () => {
    if (isOverdue) return "text-red-600";
    if (isUrgent) return "text-orange-600";
    return "text-gray-600";
  };

  const getDeadlineText = () => {
    if (isOverdue) return `${Math.abs(daysUntilDeadline)} days overdue`;
    if (daysUntilDeadline === 0) return "Due today";
    if (daysUntilDeadline === 1) return "Due tomorrow";
    return `${daysUntilDeadline} days left`;
  };

  return (
    <Card className="h-full hover:shadow-lg transition-shadow duration-200 cursor-pointer group">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start gap-2">
          <h3
            className="font-semibold text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors"
            onClick={() => onJobClick(job.id)}
          >
            {job.title}
          </h3>
          <Badge
            variant="outline"
            className={`text-xs font-medium ${getStatusColor(job.status)}`}
          >
            {job.status}
          </Badge>
        </div>

        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>by {job.client.name}</span>
          <span className={getDeadlineColor()}>{getDeadlineText()}</span>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <p className="text-gray-600 text-sm line-clamp-3 mb-4">
          {job.description}
        </p>

        <div className="space-y-3">
          {/* Budget and Bids Info */}
          <div className="flex justify-between items-center">
            <div className="text-lg font-semibold text-gray-900">
              {formatCurrency(job.budget)}
            </div>
            {job.bids && (
              <div className="text-sm text-gray-500">
                {job.bids.length} {job.bids.length === 1 ? "bid" : "bids"}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => onJobClick(job.id)}
            >
              View Details
            </Button>

            {userRole === "FREELANCER" && job.status === "OPEN" && (
              <Button
                size="sm"
                className="flex-1 bg-blue-600 hover:bg-blue-700"
                onClick={() => onJobClick(job.id)}
              >
                Place Bid
              </Button>
            )}

            {userRole === "CLIENT" && job.clientId === job.client.id && (
              <Button
                variant="secondary"
                size="sm"
                className="flex-1"
                onClick={() => onJobClick(job.id)}
              >
                Manage
              </Button>
            )}
          </div>

          {/* Additional Info */}
          <div className="text-xs text-gray-400 pt-2 border-t">
            <div className="flex justify-between">
              <span>Posted {formatDate(job.createdAt)}</span>
              {job.assignee && (
                <span className="text-blue-600">
                  Assigned to {job.assignee.name}
                </span>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
