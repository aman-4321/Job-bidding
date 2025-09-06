"use client";

import { User } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/authStore";
import { useRouter } from "next/navigation";

interface DashboardLayoutProps {
  user: User;
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

export default function DashboardLayout({
  user,
  children,
  title,
  subtitle,
}: DashboardLayoutProps) {
  const { logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const getNavigationLinks = () => {
    const baseLinks = [
      { name: "Dashboard", href: "/dashboard" },
      { name: "All Jobs", href: "/jobs" },
    ];

    if (user.role === "CLIENT") {
      return [
        ...baseLinks,
        { name: "My Jobs", href: "/jobs/my-jobs" },
        { name: "Create Job", href: "/jobs/create" },
      ];
    } else if (user.role === "FREELANCER") {
      return [...baseLinks, { name: "Assigned Jobs", href: "/jobs/assigned" }];
    } else if (user.role === "ADMIN") {
      return [
        ...baseLinks,
        { name: "User Management", href: "/admin/users" },
        { name: "Job Management", href: "/admin/jobs" },
      ];
    }

    return baseLinks;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <h1
                className="text-2xl font-bold text-blue-600 cursor-pointer"
                onClick={() => router.push("/dashboard")}
              >
                JobBid
              </h1>

              {/* Navigation Links */}
              <nav className="hidden md:flex space-x-6">
                {getNavigationLinks().map((link) => (
                  <button
                    key={link.name}
                    onClick={() => router.push(link.href)}
                    className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
                  >
                    {link.name}
                  </button>
                ))}
              </nav>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Welcome, <span className="font-medium">{user.name}</span>
              </div>
              <div className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                {user.role}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="text-gray-600 hover:text-gray-900"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">{title}</h2>
          {subtitle && <p className="mt-2 text-lg text-gray-600">{subtitle}</p>}
        </div>

        {children}
      </main>
    </div>
  );
}
