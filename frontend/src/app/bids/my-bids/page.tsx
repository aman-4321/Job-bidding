"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { useBidStore } from "@/stores/bidStore";
import { Bid } from "@/lib/types";
import DashboardLayout from "../../dashboard/components/DashboardLayout";
import BidCard from "../components/BidCard";
import BidFilters from "../components/BidFilters";
import EditBidModal from "../components/EditBidModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Pagination from "../../jobs/components/Pagination";

interface BidFiltersState {
  search: string;
  status: string;
  sortBy: string;
  sortOrder: string;
}

export default function MyBidsPage() {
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
    fetchMyBids,
    updateBid,
    deleteBid,
    setError,
  } = useBidStore();

  const router = useRouter();

  const [filters, setFilters] = useState<BidFiltersState>({
    search: "",
    status: "all",
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const [editingBid, setEditingBid] = useState<Bid | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/signin");
    } else if (!authLoading && isAuthenticated && user?.role !== "FREELANCER") {
      router.push("/dashboard");
    }
  }, [authLoading, isAuthenticated, user, router]);

  useEffect(() => {
    if (isAuthenticated && user?.role === "FREELANCER") {
      fetchMyBids(currentPage);
    }
  }, [isAuthenticated, user, currentPage]);

  const handleFilterChange = (newFilters: Partial<BidFiltersState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    // Note: Backend filtering would be implemented here
    // For now, we'll just update the local state
  };

  const handlePageChange = (page: number) => {
    fetchMyBids(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleEditBid = (bid: Bid) => {
    setEditingBid(bid);
    setIsEditModalOpen(true);
  };

  const handleSaveBid = async (data: { amount: number; message: string }) => {
    if (!editingBid) return;

    try {
      setIsUpdating(true);
      await updateBid(editingBid.id, data);
      setIsEditModalOpen(false);
      setEditingBid(null);
    } catch (error) {
      console.error("Error updating bid:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteBid = async (bidId: number) => {
    if (
      !confirm(
        "Are you sure you want to delete this bid? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await deleteBid(bidId);
    } catch (error) {
      console.error("Error deleting bid:", error);
      alert("Failed to delete bid. Please try again.");
    }
  };

  const handleViewJob = (jobId: number) => {
    router.push(`/jobs/${jobId}`);
  };

  const handleBrowseJobs = () => {
    router.push("/jobs");
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your bids...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user || user.role !== "FREELANCER") {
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
      title="My Bids"
      subtitle="Track and manage your submitted bids"
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-medium text-gray-900">
              {totalBids} {totalBids === 1 ? "bid" : "bids"} submitted
            </h3>
            <p className="text-sm text-gray-500">
              {filters.search && `Search results for "${filters.search}"`}
            </p>
          </div>
          <Button
            onClick={handleBrowseJobs}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Browse Jobs
          </Button>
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
              userRole="FREELANCER"
            />
          </div>

          {/* Bids Grid */}
          <div className="lg:col-span-3">
            {bids.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <div className="text-gray-500">
                    <p className="text-lg font-medium mb-2">No bids found</p>
                    <p className="text-sm mb-4">
                      {filters.search || filters.status
                        ? "Try adjusting your search criteria"
                        : "You haven't submitted any bids yet"}
                    </p>
                    {!filters.search && !filters.status && (
                      <Button
                        onClick={handleBrowseJobs}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        Browse Available Jobs
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  {bids.map((bid) => (
                    <BidCard
                      key={bid.id}
                      bid={bid}
                      userRole="FREELANCER"
                      onEdit={handleEditBid}
                      onDelete={handleDeleteBid}
                      onViewJob={handleViewJob}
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

        {/* Edit Bid Modal */}
        {editingBid && (
          <EditBidModal
            bid={editingBid}
            isOpen={isEditModalOpen}
            onClose={() => {
              setIsEditModalOpen(false);
              setEditingBid(null);
            }}
            onSave={handleSaveBid}
            isLoading={isUpdating}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
