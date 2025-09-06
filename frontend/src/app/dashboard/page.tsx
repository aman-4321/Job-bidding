"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import ClientDashboard from "./components/core/ClientDashboard";
import FreelancerDashboard from "./components/core/FreelancerDashboard";
import AdminDashboard from "./components/core/AdminDashboard";

export default function DashboardPage() {
  const { user, isLoading, isAuthenticated, checkAuth } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/signin");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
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

  // Render role-based dashboard
  switch (user.role) {
    case "CLIENT":
      return <ClientDashboard user={user} />;
    case "FREELANCER":
      return <FreelancerDashboard user={user} />;
    case "ADMIN":
      return <AdminDashboard user={user} />;
    default:
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-600">Invalid user role</p>
          </div>
        </div>
      );
  }
}
