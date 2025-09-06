"use client";

import { Bid } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface RecentBidsProps {
  bids: Bid[];
  userRole: "CLIENT" | "FREELANCER" | "ADMIN";
  title?: string;
}

export default function RecentBids({
  bids,
  userRole,
  title = "Recent Bids",
}: RecentBidsProps) {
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

  const handleBidClick = (bidId: number) => {
    router.push(`/bids/${bidId}`);
  };

  const handleJobClick = (jobId: number) => {
    router.push(`/jobs/${jobId}`);
  };

  const handleViewAll = () => {
    if (userRole === "CLIENT") {
      router.push("/bids/review");
    } else if (userRole === "FREELANCER") {
      router.push("/bids/my-bids");
    } else {
      router.push("/admin/bids");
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
        {bids.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No bids found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {bids.slice(0, 5).map((bid) => (
              <div
                key={bid.id}
                className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                onClick={() => handleBidClick(bid.id)}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3
                    className="font-medium text-blue-600 hover:text-blue-800 line-clamp-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleJobClick(bid.job.id);
                    }}
                  >
                    {bid.job.title}
                  </h3>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                      bid.job.status
                    )}`}
                  >
                    {bid.job.status}
                  </span>
                </div>

                <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                  {bid.message}
                </p>

                <div className="flex justify-between items-center text-sm text-gray-500">
                  <span>Bid: {formatCurrency(bid.amount)}</span>
                  <span>Budget: {formatCurrency(bid.job.budget)}</span>
                </div>

                <div className="mt-2 text-xs text-gray-500">
                  {userRole === "CLIENT" ? (
                    <>
                      Freelancer: {bid.freelancer.name} | Submitted:{" "}
                      {formatDate(bid.createdAt)}
                    </>
                  ) : userRole === "FREELANCER" ? (
                    <>
                      Client: {bid.job.client.name} | Submitted:{" "}
                      {formatDate(bid.createdAt)}
                    </>
                  ) : (
                    <>
                      Freelancer: {bid.freelancer.name} | Client:{" "}
                      {bid.job.client.name} | {formatDate(bid.createdAt)}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
