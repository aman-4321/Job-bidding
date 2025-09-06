"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface AdminFiltersState {
  search: string;
  status: string;
  role: string;
  sortBy: string;
  sortOrder: string;
}

interface AdminFiltersProps {
  filters: AdminFiltersState;
  onFilterChange: (filters: Partial<AdminFiltersState>) => void;
  type: "users" | "jobs";
}

export default function AdminFilters({
  filters,
  onFilterChange,
  type,
}: AdminFiltersProps) {
  const handleSearchChange = (value: string) => {
    onFilterChange({ search: value });
  };

  const handleStatusChange = (value: string) => {
    onFilterChange({ status: value });
  };

  const handleRoleChange = (value: string) => {
    onFilterChange({ role: value });
  };

  const handleSortChange = (value: string) => {
    onFilterChange({ sortBy: value });
  };

  const handleSortOrderChange = (value: string) => {
    onFilterChange({ sortOrder: value });
  };

  const clearFilters = () => {
    onFilterChange({
      search: "",
      status: "all",
      role: "all",
      sortBy: type === "users" ? "createdAt" : "createdAt",
      sortOrder: "desc",
    });
  };

  const hasActiveFilters =
    filters.search ||
    (filters.status && filters.status !== "all") ||
    (filters.role && filters.role !== "all") ||
    filters.sortBy !== "createdAt" ||
    filters.sortOrder !== "desc";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Filters</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search */}
        <div>
          <Label htmlFor="search">Search</Label>
          <Input
            id="search"
            placeholder={
              type === "users"
                ? "Search by name or email..."
                : "Search by job title or client name..."
            }
            value={filters.search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        {/* Status Filter (for jobs) */}
        {type === "jobs" && (
          <div>
            <Label htmlFor="status">Job Status</Label>
            <Select value={filters.status} onValueChange={handleStatusChange}>
              <SelectTrigger>
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="OPEN">Open</SelectItem>
                <SelectItem value="ASSIGNED">Assigned</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Role Filter (for users) */}
        {type === "users" && (
          <div>
            <Label htmlFor="role">User Role</Label>
            <Select value={filters.role} onValueChange={handleRoleChange}>
              <SelectTrigger>
                <SelectValue placeholder="All roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All roles</SelectItem>
                <SelectItem value="ADMIN">Admin</SelectItem>
                <SelectItem value="CLIENT">Client</SelectItem>
                <SelectItem value="FREELANCER">Freelancer</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Sort By */}
        <div>
          <Label htmlFor="sortBy">Sort By</Label>
          <Select value={filters.sortBy} onValueChange={handleSortChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {type === "users" ? (
                <>
                  <SelectItem value="createdAt">Date Created</SelectItem>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="role">Role</SelectItem>
                </>
              ) : (
                <>
                  <SelectItem value="createdAt">Date Created</SelectItem>
                  <SelectItem value="title">Job Title</SelectItem>
                  <SelectItem value="budget">Budget</SelectItem>
                  <SelectItem value="status">Status</SelectItem>
                  <SelectItem value="deadline">Deadline</SelectItem>
                </>
              )}
            </SelectContent>
          </Select>
        </div>

        {/* Sort Order */}
        <div>
          <Label htmlFor="sortOrder">Sort Order</Label>
          <Select
            value={filters.sortOrder}
            onValueChange={handleSortOrderChange}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">Descending</SelectItem>
              <SelectItem value="asc">Ascending</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <Button variant="outline" onClick={clearFilters} className="w-full">
            Clear Filters
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
