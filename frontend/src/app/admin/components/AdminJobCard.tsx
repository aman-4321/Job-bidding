"use client";

import { Job } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface AdminJobCardProps {
  job: Job;
  onDelete?: (jobId: number) => void;
  onView?: (jobId: number) => void;
  showActions?: boolean;
}

export default function AdminJobCard({
  job,
  onDelete,
  onView,
  showActions = true,
}: AdminJobCardProps) {
  const getStatusBadge = (status: string) => {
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

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete job "${job.title}"? This action cannot be undone.`)) {
      onDelete?.(job.id);
    }
  };

  const handleView = () => {
    onView?.(job.id);
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className="text-lg font-semibold text-gray-900 mb-1">
              {job.title}
            </CardTitle>
            <p className="text-sm text-gray-600">Client: {job.client.name}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            {getStatusBadge(job.status)}
            <span className="text-xs text-gray-500">
              {new Date(job.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="space-y-3">
          {/* Job Info */}
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Budget:</span>
            <span className="text-lg font-bold text-green-600">${job.budget}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Status:</span>
            <span className="text-sm text-gray-600">{job.status}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Deadline:</span>
            <span className="text-sm text-gray-600">
              {new Date(job.deadline).toLocaleDateString()}
            </span>
          </div>

          {job.assignee && (
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">Assigned to:</span>
              <span className="text-sm text-gray-600">{job.assignee.name}</span>
            </div>
          )}

          {/* Job Description */}
          <div>
            <span className="text-sm font-medium text-gray-700 block mb-1">
              Description:
            </span>
            <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded-md line-clamp-3">
              {job.description}
            </p>
          </div>

          {/* Actions */}
          {showActions && (
            <div className="flex gap-2 pt-2">
              {onView && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleView}
                  className="flex-1"
                >
                  View Job
                </Button>
              )}
              
              {onDelete && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleDelete}
                  className="flex-1"
                >
                  Delete Job
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
