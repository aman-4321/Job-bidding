"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import axios from "axios";
import { Job } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DollarSign, MessageSquare } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

const bidSchema = z.object({
  amount: z
    .number()
    .min(1, "Amount must be at least $1")
    .max(1000000, "Amount cannot exceed $1,000,000"),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(1000, "Message cannot exceed 1000 characters"),
});

type BidFormData = z.infer<typeof bidSchema>;

interface BidFormProps {
  job: Job;
  onSubmit: (data: BidFormData) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
}

export default function BidForm({
  job,
  onSubmit,
  onCancel,
  isLoading,
}: BidFormProps) {
  const [error, setError] = useState<string | null>(null);

  const form = useForm<BidFormData>({
    resolver: zodResolver(bidSchema),
    defaultValues: {
      amount: 0,
      message: "",
    },
  });

  const handleSubmit = async (data: BidFormData) => {
    try {
      setError(null);
      await onSubmit(data);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Failed to submit bid. Please try again."
        );
      } else {
        setError("Failed to submit bid. Please try again.");
      }
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Place Your Bid
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Job Budget Reference */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Job Budget:</strong> {formatCurrency(job.budget)}
            </p>
            <p className="text-xs text-blue-600 mt-1">
              Consider the project scope and your expertise when setting your
              bid amount.
            </p>
          </div>

          {/* Bid Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount">Your Bid Amount *</Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="1"
                max="1000000"
                placeholder="0.00"
                className="pl-10"
                {...form.register("amount", { valueAsNumber: true })}
              />
            </div>
            {form.formState.errors.amount && (
              <p className="text-sm text-red-600">
                {form.formState.errors.amount.message}
              </p>
            )}
          </div>

          {/* Bid Message */}
          <div className="space-y-2">
            <Label htmlFor="message" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Your Proposal *
            </Label>
            <Textarea
              id="message"
              placeholder="Explain why you're the best fit for this project. Include your relevant experience, approach, and timeline..."
              className="min-h-[120px]"
              {...form.register("message")}
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>{form.watch("message")?.length || 0}/1000 characters</span>
              <span>Minimum 10 characters</span>
            </div>
            {form.formState.errors.message && (
              <p className="text-sm text-red-600">
                {form.formState.errors.message.message}
              </p>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={isLoading || !form.formState.isValid}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {isLoading ? "Submitting..." : "Submit Bid"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>

          {/* Terms */}
          <div className="text-xs text-gray-500 pt-2 border-t">
            <p>
              By submitting this bid, you agree to complete the project as
              described within the specified timeline. The client will review
              all bids and may contact you for additional information.
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
