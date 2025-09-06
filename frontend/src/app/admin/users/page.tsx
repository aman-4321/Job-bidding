"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { useAdminStore } from "@/stores/adminStore";
import DashboardLayout from "../../dashboard/components/DashboardLayout";
import UserCard from "../components/UserCard";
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

export default function AdminUsersPage() {
  const {
    user,
    isLoading: authLoading,
    isAuthenticated,
    checkAuth,
  } = useAuthStore();

  const {
    users,
    isLoading,
    error,
    currentPage,
    totalPages,
    totalItems,
    fetchAllUsers,
    deleteUser,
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

  const [deletingUser, setDeletingUser] = useState<number | null>(null);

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
      fetchAllUsers(currentPage);
    }
  }, [isAuthenticated, user, currentPage]);

  const handleFilterChange = (newFilters: Partial<AdminFiltersState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    // Note: Backend filtering would be implemented here
    // For now, we'll just update the local state
  };

  const handlePageChange = (page: number) => {
    fetchAllUsers(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteUser = async (userId: number) => {
    try {
      setDeletingUser(userId);
      await deleteUser(userId);
    } catch (error) {
      console.error("Error deleting user:", error);
      alert("Failed to delete user. Please try again.");
    } finally {
      setDeletingUser(null);
    }
  };

  const handleViewJobs = () => {
    router.push("/admin/jobs");
  };

  const handleBackToDashboard = () => {
    router.push("/dashboard");
  };

  // Get user statistics
  const userStats = {
    total: users.length,
    admins: users.filter((u) => u.role === "ADMIN").length,
    clients: users.filter((u) => u.role === "CLIENT").length,
    freelancers: users.filter((u) => u.role === "FREELANCER").length,
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading users...</p>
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
      title="User Management"
      subtitle="Manage all system users"
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-medium text-gray-900">
              {totalItems} {totalItems === 1 ? "user" : "users"} registered
            </h3>
            <p className="text-sm text-gray-500">
              {filters.search && `Search results for "${filters.search}"`}
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleBackToDashboard} variant="outline">
              Dashboard
            </Button>
            <Button onClick={handleViewJobs} variant="outline">
              Manage Jobs
            </Button>
          </div>
        </div>

        {/* User Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">
                  {userStats.total}
                </p>
                <p className="text-sm text-gray-600">Total Users</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-purple-600">
                  {userStats.admins}
                </p>
                <p className="text-sm text-gray-600">Admins</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">
                  {userStats.clients}
                </p>
                <p className="text-sm text-gray-600">Clients</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">
                  {userStats.freelancers}
                </p>
                <p className="text-sm text-gray-600">Freelancers</p>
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
              type="users"
            />
          </div>

          {/* Users Grid */}
          <div className="lg:col-span-3">
            {users.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <div className="text-gray-500">
                    <p className="text-lg font-medium mb-2">No users found</p>
                    <p className="text-sm">
                      {filters.search || filters.role
                        ? "Try adjusting your search criteria"
                        : "No users are registered in the system"}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  {users.map((userItem) => (
                    <UserCard
                      key={userItem.id}
                      user={userItem}
                      onDelete={handleDeleteUser}
                      showActions={userItem.id !== user.id} // Don't allow self-deletion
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
