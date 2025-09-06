"use client";

import { useState } from "react";
import { Bid } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface EditBidModalProps {
  bid: Bid;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { amount: number; message: string }) => Promise<void>;
  isLoading?: boolean;
}

export default function EditBidModal({
  bid,
  isOpen,
  onClose,
  onSave,
  isLoading = false,
}: EditBidModalProps) {
  const [amount, setAmount] = useState(bid.amount.toString());
  const [message, setMessage] = useState(bid.message);
  const [errors, setErrors] = useState<{ amount?: string; message?: string }>(
    {}
  );

  const validateForm = () => {
    const newErrors: { amount?: string; message?: string } = {};

    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      newErrors.amount = "Please enter a valid amount greater than 0";
    }

    if (!message.trim()) {
      newErrors.message = "Message is required";
    }

    if (message.trim().length < 10) {
      newErrors.message = "Message must be at least 10 characters long";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      await onSave({
        amount: Number(amount),
        message: message.trim(),
      });
      onClose();
    } catch (error) {
      // Error handling is done in the parent component
    }
  };

  const handleClose = () => {
    setAmount(bid.amount.toString());
    setMessage(bid.message);
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Edit Bid</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Job Info */}
          <div className="bg-gray-50 p-3 rounded-md">
            <h4 className="font-medium text-gray-900">{bid.job.title}</h4>
            <p className="text-sm text-gray-600">
              Client: {bid.job.client.name}
            </p>
            <p className="text-sm text-gray-600">Budget: ${bid.job.budget}</p>
          </div>

          {/* Amount */}
          <div>
            <Label htmlFor="amount">Bid Amount ($)</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter your bid amount"
              className={errors.amount ? "border-red-500" : ""}
            />
            {errors.amount && (
              <p className="text-sm text-red-500 mt-1">{errors.amount}</p>
            )}
          </div>

          {/* Message */}
          <div>
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Explain why you're the best fit for this job..."
              rows={4}
              className={errors.message ? "border-red-500" : ""}
            />
            {errors.message && (
              <p className="text-sm text-red-500 mt-1">{errors.message}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isLoading}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {isLoading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
