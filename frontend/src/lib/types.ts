export interface User {
  id: number;
  name: string;
  email: string;
  role: "CLIENT" | "FREELANCER" | "ADMIN";
  createdAt: string;
  updatedAt?: string;
}

export interface AuthResponse {
  message: string;
  user: User;
}

export interface SignupData {
  name: string;
  email: string;
  password: string;
  role: "CLIENT" | "FREELANCER" | "ADMIN";
}

export interface SigninData {
  email: string;
  password: string;
}

export interface AuthError {
  message: string;
  error?: any;
}

export interface Job {
  id: number;
  title: string;
  description: string;
  budget: number;
  deadline: string;
  status: "OPEN" | "ASSIGNED" | "COMPLETED" | "CANCELLED";
  createdAt: string;
  updatedAt: string;
  clientId: number;
  assigneeId?: number;
  client: {
    id: number;
    name: string;
    email: string;
  };
  assignee?: {
    id: number;
    name: string;
    email: string;
  };
  bids?: Bid[];
}

export interface Bid {
  id: number;
  amount: number;
  message: string;
  createdAt: string;
  updatedAt: string;
  jobId: number;
  freelancerId: number;
  job: {
    id: number;
    title: string;
    budget: number;
    status: string;
    client: {
      id: number;
      name: string;
      email: string;
    };
  };
  freelancer: {
    id: number;
    name: string;
    email: string;
  };
}

export interface DashboardStats {
  totalJobs?: number;
  activeJobs?: number;
  completedJobs?: number;
  totalBids?: number;
  pendingBids?: number;
  acceptedBids?: number;
  totalUsers?: number;
  totalClients?: number;
  totalFreelancers?: number;
}
