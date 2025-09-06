"use client";

import { User } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface UserCardProps {
  user: User;
  onDelete?: (userId: number) => void;
  showActions?: boolean;
}

export default function UserCard({
  user,
  onDelete,
  showActions = true,
}: UserCardProps) {
  const getRoleBadge = (role: string) => {
    switch (role) {
      case "ADMIN":
        return (
          <Badge variant="outline" className="bg-purple-50 text-purple-700">
            Admin
          </Badge>
        );
      case "CLIENT":
        return (
          <Badge variant="outline" className="bg-blue-50 text-blue-700">
            Client
          </Badge>
        );
      case "FREELANCER":
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700">
            Freelancer
          </Badge>
        );
      default:
        return <Badge variant="outline">{role}</Badge>;
    }
  };

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete user "${user.name}"? This action cannot be undone.`)) {
      onDelete?.(user.id);
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className="text-lg font-semibold text-gray-900 mb-1">
              {user.name}
            </CardTitle>
            <p className="text-sm text-gray-600">{user.email}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            {getRoleBadge(user.role)}
            <span className="text-xs text-gray-500">
              {new Date(user.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="space-y-3">
          {/* User Info */}
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Role:</span>
            <span className="text-sm text-gray-600">{user.role}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Member since:</span>
            <span className="text-sm text-gray-600">
              {new Date(user.createdAt).toLocaleDateString()}
            </span>
          </div>

          {user.updatedAt && (
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">Last updated:</span>
              <span className="text-sm text-gray-600">
                {new Date(user.updatedAt).toLocaleDateString()}
              </span>
            </div>
          )}

          {/* Actions */}
          {showActions && onDelete && (
            <div className="flex gap-2 pt-2">
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                className="flex-1"
              >
                Delete User
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
