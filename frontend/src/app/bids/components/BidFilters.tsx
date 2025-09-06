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

interface BidFiltersState {
  search: string;
  status: string;
  sortBy: string;
  sortOrder: string;
}

interface BidFiltersProps {
  filters: BidFiltersState;
  onFilterChange: (filters: Partial<BidFiltersState>) => void;
  userRole: "CLIENT" | "FREELANCER" | "ADMIN";
}

export default function BidFilters({
  filters,
  onFilterChange,
  userRole,
}: BidFiltersProps) {
  const handleSearchChange = (value: string) => {
    onFilterChange({ search: value });
  };

  const handleStatusChange = (value: string) => {
    onFilterChange({ status: value });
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
      sortBy: "createdAt",
      sortOrder: "desc",
    });
  };

  const hasActiveFilters =
    filters.search ||
    (filters.status && filters.status !== "all") ||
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
            placeholder="Search by job title or client name..."
            value={filters.search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        {/* Job Status */}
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

        {/* Sort By */}
        <div>
          <Label htmlFor="sortBy">Sort By</Label>
          <Select value={filters.sortBy} onValueChange={handleSortChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt">Date Created</SelectItem>
              <SelectItem value="amount">Bid Amount</SelectItem>
              <SelectItem value="job.title">Job Title</SelectItem>
              {userRole === "CLIENT" && (
                <SelectItem value="freelancer.name">Freelancer</SelectItem>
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
