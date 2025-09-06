"use client";

import { Bid, Job, User } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  User as UserIcon,
  DollarSign,
  Calendar,
  MessageSquare,
} from "lucide-react";

interface BidListProps {
  bids: Bid[];
  job: Job;
  user: User;
  onAssign: (freelancerId: number) => void;
  canManage: boolean;
  isAssignedToMe: boolean;
}

export default function BidList({
  bids,
  job,
  user,
  onAssign,
  canManage,
}: BidListProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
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

  const getBudgetComparison = (bidAmount: number, jobBudget: number) => {
    const percentage = (bidAmount / jobBudget) * 100;
    if (percentage <= 50)
      return { color: "text-green-600", text: "Under budget" };
    if (percentage <= 75)
      return { color: "text-yellow-600", text: "Good value" };
    if (percentage <= 100)
      return { color: "text-orange-600", text: "At budget" };
    return { color: "text-red-600", text: "Over budget" };
  };

  const sortBids = (bids: Bid[]) => {
    return [...bids].sort((a, b) => {
      return a.amount - b.amount;
    });
  };

  const sortedBids = sortBids(bids);

  if (bids.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Bids</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium mb-2">No bids yet</p>
            <p className="text-sm">
              {job.status === "OPEN"
                ? "Be the first to bid on this project!"
                : "No bids were received for this job."}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Bids ({bids.length})</span>
          {canManage && job.status === "OPEN" && (
            <Badge variant="outline" className="text-xs">
              Click &quot;Assign&quot; to select a freelancer
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sortedBids.map((bid) => {
            const budgetComparison = getBudgetComparison(
              bid.amount,
              job.budget
            );
            const isMyBid = bid.freelancerId === user.id;
            const isAssigned = job.assigneeId === bid.freelancerId;

            return (
              <div
                key={bid.id}
                className={`border rounded-lg p-4 transition-colors ${
                  isMyBid ? "bg-blue-50 border-blue-200" : "bg-white"
                } ${isAssigned ? "ring-2 ring-green-200 bg-green-50" : ""}`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <UserIcon className="h-5 w-5 text-gray-600" />
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {bid.freelancer.name}
                      </h4>
                      <p className="text-sm text-gray-500">
                        {bid.freelancer.email}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center gap-2 mb-1">
                      <DollarSign className="h-4 w-4 text-green-600" />
                      <span className="text-xl font-bold text-gray-900">
                        {formatCurrency(bid.amount)}
                      </span>
                    </div>
                    <p className={`text-xs ${budgetComparison.color}`}>
                      {budgetComparison.text}
                    </p>
                  </div>
                </div>

                <div className="mb-3">
                  <p className="text-gray-700 text-sm leading-relaxed">
                    {bid.message}
                  </p>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      <span>Submitted {formatDate(bid.createdAt)}</span>
                    </div>
                    {isMyBid && (
                      <Badge variant="secondary" className="text-xs">
                        Your Bid
                      </Badge>
                    )}
                    {isAssigned && (
                      <Badge className="bg-green-600 text-white text-xs">
                        Selected
                      </Badge>
                    )}
                  </div>

                  {canManage && job.status === "OPEN" && !isAssigned && (
                    <Button
                      size="sm"
                      onClick={() => onAssign(bid.freelancerId)}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Assign Job
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary for Clients */}
        {canManage && bids.length > 0 && (
          <div className="mt-6 pt-4 border-t bg-gray-50 p-4 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Bid Summary</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Lowest Bid</p>
                <p className="font-semibold text-green-600">
                  {formatCurrency(Math.min(...bids.map((b) => b.amount)))}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Highest Bid</p>
                <p className="font-semibold text-red-600">
                  {formatCurrency(Math.max(...bids.map((b) => b.amount)))}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Average Bid</p>
                <p className="font-semibold text-gray-900">
                  {formatCurrency(
                    bids.reduce((sum, b) => sum + b.amount, 0) / bids.length
                  )}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Total Bids</p>
                <p className="font-semibold text-gray-900">{bids.length}</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
