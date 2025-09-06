"use client";

import { Bid } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
// import { formatDistanceToNow } from "date-fns";

interface BidCardProps {
  bid: Bid;
  userRole: "CLIENT" | "FREELANCER" | "ADMIN";
  onEdit?: (bid: Bid) => void;
  onDelete?: (bidId: number) => void;
  onAssign?: (freelancerId: number) => void;
  onViewJob?: (jobId: number) => void;
  showActions?: boolean;
}

export default function BidCard({
  bid,
  userRole,
  onEdit,
  onDelete,
  onAssign,
  onViewJob,
  showActions = true,
}: BidCardProps) {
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

  const canEdit = userRole === "FREELANCER" && bid.job.status === "OPEN";
  const canDelete = userRole === "FREELANCER" && bid.job.status === "OPEN";
  const canAssign = userRole === "CLIENT" && bid.job.status === "OPEN";

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className="text-lg font-semibold text-gray-900 mb-1">
              {bid.job.title}
            </CardTitle>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>Client: {bid.job.client.name}</span>
              <span>•</span>
              <span>Budget: ${bid.job.budget}</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            {getStatusBadge(bid.job.status)}
            <span className="text-xs text-gray-500">
              {new Date(bid.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="space-y-3">
          {/* Bid Amount */}
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Your Bid:</span>
            <span className="text-lg font-bold text-green-600">
              ${bid.amount}
            </span>
          </div>

          {/* Bid Message */}
          <div>
            <span className="text-sm font-medium text-gray-700 block mb-1">
              Message:
            </span>
            <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded-md">
              {bid.message}
            </p>
          </div>

          {/* Actions */}
          {showActions && (
            <div className="flex gap-2 pt-2">
              {onViewJob && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onViewJob(bid.job.id)}
                  className="flex-1"
                >
                  View Job
                </Button>
              )}

              {canEdit && onEdit && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onEdit(bid)}
                  className="flex-1"
                >
                  Edit Bid
                </Button>
              )}

              {canDelete && onDelete && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => onDelete(bid.id)}
                  className="flex-1"
                >
                  Delete Bid
                </Button>
              )}

              {canAssign && onAssign && (
                <Button
                  size="sm"
                  onClick={() => onAssign(bid.freelancerId)}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  Assign Job
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
