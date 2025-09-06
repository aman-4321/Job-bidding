"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuthStore } from "@/stores/authStore";
import { Job } from "@/lib/types";
import { axiosInstance } from "@/lib/axios";
import DashboardLayout from "../../../dashboard/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateJobSchema, UpdateJobFormData } from "@/lib/validations";
import { AxiosError } from "axios";

export default function EditJobPage() {
  const {
    user,
    isLoading: authLoading,
    isAuthenticated,
    checkAuth,
  } = useAuthStore();
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;

  const [job, setJob] = useState<Job | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<UpdateJobFormData>({
    resolver: zodResolver(updateJobSchema),
    defaultValues: {
      title: "",
      description: "",
      budget: "",
      deadline: "",
    },
  });

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/signin");
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated && jobId) {
      fetchJobDetails();
    }
  }, [isAuthenticated, jobId]);

  const fetchJobDetails = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await axiosInstance.get(`/jobs/${jobId}`);
      const jobData = response.data.job;

      // Check if user can edit this job
      if (user?.role !== "ADMIN" && jobData.clientId !== user?.id) {
        setError("You don't have permission to edit this job");
        return;
      }

      // Check if job can be edited
      if (jobData.status === "COMPLETED") {
        setError("Cannot edit completed jobs");
        return;
      }

      setJob(jobData);

      // Populate form with existing data
      form.reset({
        title: jobData.title,
        description: jobData.description,
        budget: jobData.budget.toString(),
        deadline: new Date(jobData.deadline).toISOString().split("T")[0],
      });
    } catch (error: any) {
      console.error("Error fetching job details:", error);
      if (error.response?.status === 404) {
        setError("Job not found");
      } else {
        setError("Failed to load job details");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: UpdateJobFormData) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const updateData: any = {};

      if (data.title) updateData.title = data.title;
      if (data.description) updateData.description = data.description;
      if (data.budget) updateData.budget = parseFloat(data.budget);
      if (data.deadline)
        updateData.deadline = new Date(data.deadline).toISOString();

      const response = await axiosInstance.put(`/jobs/${jobId}`, updateData);

      // Redirect to job details page
      router.push(`/jobs/${jobId}`);
    } catch (err) {
      const errorMessage =
        err instanceof AxiosError
          ? err.response?.data?.message || "Failed to update job"
          : "Failed to update job";
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading job details...</p>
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

  if (error) {
    return (
      <DashboardLayout user={user} title="Error">
        <Card>
          <CardContent className="text-center py-12">
            <div className="text-red-500">
              <p className="text-lg font-medium mb-2">{error}</p>
              <Button
                variant="outline"
                onClick={() => router.push("/jobs")}
                className="mt-4"
              >
                Back to Jobs
              </Button>
            </div>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  if (!job) {
    return (
      <DashboardLayout user={user} title="Loading...">
        <div className="text-center py-12">
          <p className="text-gray-600">Loading job details...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      user={user}
      title="Edit Job"
      subtitle={`Editing: ${job.title}`}
    >
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Update Job Details</CardTitle>
            <CardDescription>
              Modify the information for your job posting
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Job Title</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Build a React e-commerce website"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe your project in detail..."
                          className="min-h-[120px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="budget"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Budget (USD)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="1000"
                            min="1"
                            max="1000000"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="deadline"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Deadline</FormLabel>
                        <FormControl>
                          <Input
                            type="date"
                            min={new Date().toISOString().split("T")[0]}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {error && (
                  <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
                    {error}
                  </div>
                )}

                <div className="flex gap-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push(`/jobs/${jobId}`)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                  >
                    {isSubmitting ? "Updating Job..." : "Update Job"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
