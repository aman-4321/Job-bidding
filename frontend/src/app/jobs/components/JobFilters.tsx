"use client";

import { useState } from "react";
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

interface JobFiltersState {
  search: string;
  status: string;
  minBudget: string;
  maxBudget: string;
  sortBy: string;
  sortOrder: string;
}

interface JobFiltersProps {
  filters: JobFiltersState;
  onFilterChange: (filters: Partial<JobFiltersState>) => void;
  userRole: "CLIENT" | "FREELANCER" | "ADMIN";
}

export default function JobFilters({
  filters,
  onFilterChange,
  userRole,
}: JobFiltersProps) {
  const [localFilters, setLocalFilters] = useState(filters);

  const handleFilterChange = (key: keyof JobFiltersState, value: string) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
  };

  const applyFilters = () => {
    onFilterChange(localFilters);
  };

  const clearFilters = () => {
    const clearedFilters = {
      search: "",
      status: "all",
      minBudget: "",
      maxBudget: "",
      sortBy: "createdAt",
      sortOrder: "desc",
    };
    setLocalFilters(clearedFilters);
    onFilterChange(clearedFilters);
  };

  const hasActiveFilters =
    localFilters.search ||
    (localFilters.status && localFilters.status !== "all") ||
    localFilters.minBudget ||
    localFilters.maxBudget ||
    localFilters.sortBy !== "createdAt" ||
    localFilters.sortOrder !== "desc";

  return (
    <Card className="sticky top-4">
      <CardHeader>
        <CardTitle className="text-lg">Filters</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search */}
        <div className="space-y-2">
          <Label htmlFor="search">Search Jobs</Label>
          <Input
            id="search"
            placeholder="Search by title or description..."
            value={localFilters.search}
            onChange={(e) => handleFilterChange("search", e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && applyFilters()}
          />
        </div>

        {/* Status Filter */}
        <div className="space-y-2">
          <Label>Status</Label>
          <Select
            value={localFilters.status}
            onValueChange={(value) => handleFilterChange("status", value)}
          >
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

        {/* Budget Range */}
        <div className="space-y-2">
          <Label>Budget Range</Label>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label htmlFor="minBudget" className="text-xs text-gray-500">
                Min
              </Label>
              <Input
                id="minBudget"
                type="number"
                placeholder="0"
                value={localFilters.minBudget}
                onChange={(e) =>
                  handleFilterChange("minBudget", e.target.value)
                }
              />
            </div>
            <div>
              <Label htmlFor="maxBudget" className="text-xs text-gray-500">
                Max
              </Label>
              <Input
                id="maxBudget"
                type="number"
                placeholder="10000"
                value={localFilters.maxBudget}
                onChange={(e) =>
                  handleFilterChange("maxBudget", e.target.value)
                }
              />
            </div>
          </div>
        </div>

        {/* Sort By */}
        <div className="space-y-2">
          <Label>Sort By</Label>
          <Select
            value={localFilters.sortBy}
            onValueChange={(value) => handleFilterChange("sortBy", value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt">Date Posted</SelectItem>
              <SelectItem value="deadline">Deadline</SelectItem>
              <SelectItem value="budget">Budget</SelectItem>
              <SelectItem value="title">Title</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Sort Order */}
        <div className="space-y-2">
          <Label>Order</Label>
          <Select
            value={localFilters.sortOrder}
            onValueChange={(value) => handleFilterChange("sortOrder", value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">Newest First</SelectItem>
              <SelectItem value="asc">Oldest First</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Quick Filters */}
        <div className="space-y-2">
          <Label>Quick Filters</Label>
          <div className="space-y-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start"
              onClick={() => {
                const quickFilter = { ...localFilters, status: "OPEN" };
                setLocalFilters(quickFilter);
                onFilterChange(quickFilter);
              }}
            >
              Open Jobs Only
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start"
              onClick={() => {
                const quickFilter = {
                  ...localFilters,
                  minBudget: "1000",
                  maxBudget: "5000",
                };
                setLocalFilters(quickFilter);
                onFilterChange(quickFilter);
              }}
            >
              $1K - $5K Budget
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start"
              onClick={() => {
                const quickFilter = {
                  ...localFilters,
                  sortBy: "deadline",
                  sortOrder: "asc",
                };
                setLocalFilters(quickFilter);
                onFilterChange(quickFilter);
              }}
            >
              Urgent Deadlines
            </Button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-4 border-t">
          <Button
            onClick={applyFilters}
            className="w-full"
            disabled={!hasActiveFilters}
          >
            Apply Filters
          </Button>
          {hasActiveFilters && (
            <Button variant="outline" onClick={clearFilters} className="w-full">
              Clear All
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
