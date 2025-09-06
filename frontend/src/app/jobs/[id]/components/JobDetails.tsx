"use client";

import { Job, User } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  DollarSign,
  User as UserIcon,
  Clock,
  FileText,
} from "lucide-react";

interface JobDetailsProps {
  job: Job;
  user: User;
  onEdit: () => void;
  onDelete: () => void;
  canManage: boolean;
}

export default function JobDetails({ job }: JobDetailsProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "OPEN":
        return "bg-green-100 text-green-800 border-green-200";
      case "ASSIGNED":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "COMPLETED":
        return "bg-gray-100 text-gray-800 border-gray-200";
      case "CANCELLED":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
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

  const getDaysUntilDeadline = (deadline: string) => {
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysUntilDeadline = getDaysUntilDeadline(job.deadline);
  const isUrgent = daysUntilDeadline <= 3 && daysUntilDeadline >= 0;
  const isOverdue = daysUntilDeadline < 0;

  const getDeadlineColor = () => {
    if (isOverdue) return "text-red-600";
    if (isUrgent) return "text-orange-600";
    return "text-gray-600";
  };

  const getDeadlineText = () => {
    if (isOverdue) return `${Math.abs(daysUntilDeadline)} days overdue`;
    if (daysUntilDeadline === 0) return "Due today";
    if (daysUntilDeadline === 1) return "Due tomorrow";
    return `${daysUntilDeadline} days left`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Job Information */}
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <CardTitle className="text-2xl mb-2">{job.title}</CardTitle>
                <div className="flex items-center gap-2 mb-4">
                  <Badge
                    variant="outline"
                    className={`text-sm font-medium ${getStatusColor(
                      job.status
                    )}`}
                  >
                    {job.status}
                  </Badge>
                  {isUrgent && (
                    <Badge variant="destructive" className="text-xs">
                      Urgent
                    </Badge>
                  )}
                  {isOverdue && (
                    <Badge variant="destructive" className="text-xs">
                      Overdue
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose max-w-none">
              <h4 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Description
              </h4>
              <div className="text-gray-700 whitespace-pre-wrap leading-relaxed break-words overflow-wrap-anywhere">
                {job.description}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Job Information Sidebar */}
      <div className="space-y-6">
        {/* Budget & Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Job Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <DollarSign className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-500">Budget</p>
                <p className="text-xl font-semibold text-gray-900">
                  {formatCurrency(job.budget)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-500">Deadline</p>
                <p className="font-medium text-gray-900">
                  {formatDate(job.deadline)}
                </p>
                <p className={`text-sm ${getDeadlineColor()}`}>
                  {getDeadlineText()}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-gray-600" />
              <div>
                <p className="text-sm text-gray-500">Posted</p>
                <p className="font-medium text-gray-900">
                  {formatDate(job.createdAt)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Client Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Client Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <UserIcon className="h-5 w-5 text-gray-600" />
              <div>
                <p className="font-medium text-gray-900">{job.client.name}</p>
                <p className="text-sm text-gray-500">{job.client.email}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Assignment Information */}
        {job.assignee && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Assigned Freelancer</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <UserIcon className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-medium text-gray-900">
                    {job.assignee.name}
                  </p>
                  <p className="text-sm text-gray-500">{job.assignee.email}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Bids Information */}
        {job.bids && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Bids</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">
                  {job.bids.length}
                </p>
                <p className="text-sm text-gray-500">
                  {job.bids.length === 1 ? "bid received" : "bids received"}
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
