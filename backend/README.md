# API Documentation

## Base URL

```
http://localhost:8080/api/v1
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

---

## User Management

### POST /user/signup

Register a new user.

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "CLIENT" // Optional: CLIENT, FREELANCER, ADMIN (default: CLIENT)
}
```

**Response:**

```json
{
  "message": "User created successfully",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "CLIENT",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### POST /user/signin

Login user.

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "message": "Logged in successfully",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "CLIENT"
  }
}
```

### POST /user/logout

Logout user (requires authentication).

**Response:**

```json
{
  "message": "Logged out successfully"
}
```

### GET /user/me

Get current user profile (requires authentication).

**Response:**

```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "CLIENT"
  }
}
```

### PUT /user/profile

Update user profile (requires authentication).

**Request Body:**

```json
{
  "name": "John Smith", // Optional
  "email": "johnsmith@example.com" // Optional
}
```

**Response:**

```json
{
  "message": "User updated successfully",
  "user": {
    "id": 1,
    "name": "John Smith",
    "email": "johnsmith@example.com",
    "role": "CLIENT",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### PUT /user/change-password

Change user password (requires authentication).

**Request Body:**

```json
{
  "currentPassword": "oldpassword123",
  "newPassword": "newpassword123"
}
```

**Response:**

```json
{
  "message": "Password changed successfully"
}
```

---

## Job Management

### GET /jobs

Get all jobs with optional filters (requires authentication).

**Query Parameters:**

- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 50)
- `status` (optional): Job status (OPEN, ASSIGNED, COMPLETED, CANCELLED)
- `search` (optional): Search in title and description
- `minBudget` (optional): Minimum budget
- `maxBudget` (optional): Maximum budget

**Example Request:**

```
GET /jobs?page=1&limit=10&status=OPEN&search=web&minBudget=100&maxBudget=5000
```

**Response:**

```json
{
  "message": "Jobs retrieved successfully",
  "jobs": [
    {
      "id": 1,
      "title": "Web Development Project",
      "description": "Build a responsive website",
      "budget": 2500,
      "deadline": "2024-02-01T00:00:00.000Z",
      "status": "OPEN",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "client": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com"
      },
      "assignee": null,
      "_count": {
        "bids": 3
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "pages": 3
  }
}
```

### POST /jobs

Create a new job (requires CLIENT role).

**Request Body:**

```json
{
  "title": "Web Development Project",
  "description": "Build a responsive website with modern design",
  "budget": 2500,
  "deadline": "2024-02-01T00:00:00.000Z"
}
```

**Response:**

```json
{
  "message": "Job created successfully",
  "job": {
    "id": 1,
    "title": "Web Development Project",
    "description": "Build a responsive website with modern design",
    "budget": 2500,
    "deadline": "2024-02-01T00:00:00.000Z",
    "status": "OPEN",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "client": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "assignee": null,
    "bids": [],
    "_count": {
      "bids": 0
    }
  }
}
```

### GET /jobs/:id

Get a specific job by ID (requires authentication).

**Response:**

```json
{
  "message": "Job retrieved successfully",
  "job": {
    "id": 1,
    "title": "Web Development Project",
    "description": "Build a responsive website",
    "budget": 2500,
    "deadline": "2024-02-01T00:00:00.000Z",
    "status": "OPEN",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "client": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "assignee": null,
    "bids": [
      {
        "id": 1,
        "amount": 2000,
        "message": "I can complete this project efficiently",
        "createdAt": "2024-01-01T00:00:00.000Z",
        "freelancer": {
          "id": 2,
          "name": "Jane Smith",
          "email": "jane@example.com"
        }
      }
    ]
  }
}
```

### PUT /jobs/:id

Update a job (requires authentication - only job owner or admin).

**Request Body:**

```json
{
  "title": "Updated Web Development Project", // Optional
  "description": "Updated description", // Optional
  "budget": 3000, // Optional
  "deadline": "2024-03-01T00:00:00.000Z", // Optional
  "status": "ASSIGNED" // Optional
}
```

**Response:**

```json
{
  "message": "Job updated successfully",
  "job": {
    "id": 1,
    "title": "Updated Web Development Project",
    "description": "Updated description",
    "budget": 3000,
    "deadline": "2024-03-01T00:00:00.000Z",
    "status": "ASSIGNED",
    "updatedAt": "2024-01-01T00:00:00.000Z",
    "client": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "assignee": {
      "id": 2,
      "name": "Jane Smith",
      "email": "jane@example.com"
    },
    "_count": {
      "bids": 3
    }
  }
}
```

### DELETE /jobs/:id

Delete a job (requires authentication - only job owner or admin).

**Response:**

```json
{
  "message": "Job deleted successfully"
}
```

### POST /jobs/:id/assign

Assign a job to a freelancer (requires CLIENT role).

**Request Body:**

```json
{
  "freelancerId": 2
}
```

**Response:**

```json
{
  "message": "Job assigned successfully",
  "job": {
    "id": 1,
    "title": "Web Development Project",
    "status": "ASSIGNED",
    "assignee": {
      "id": 2,
      "name": "Jane Smith",
      "email": "jane@example.com"
    },
    "bids": [...]
  }
}
```

### POST /jobs/:id/complete

Mark a job as completed (requires FREELANCER role - only assigned freelancer).

**Response:**

```json
{
  "message": "Job completed successfully",
  "job": {
    "id": 1,
    "title": "Web Development Project",
    "status": "COMPLETED",
    "client": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "assignee": {
      "id": 2,
      "name": "Jane Smith",
      "email": "jane@example.com"
    }
  }
}
```

### GET /jobs/client/my-jobs

Get jobs posted by the current client (requires CLIENT role).

**Query Parameters:** Same as GET /jobs

**Response:** Same format as GET /jobs

### GET /jobs/freelancer/my-jobs

Get jobs assigned to the current freelancer (requires FREELANCER role).

**Query Parameters:** Same as GET /jobs

**Response:** Same format as GET /jobs

---

## Bid Management

### GET /bids

Get all bids with optional filters (requires authentication).

**Query Parameters:**

- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 50)
- `jobId` (optional): Filter by job ID

**Example Request:**

```
GET /bids?page=1&limit=10&jobId=1
```

**Response:**

```json
{
  "message": "Bids retrieved successfully",
  "bids": [
    {
      "id": 1,
      "amount": 2000,
      "message": "I can complete this project efficiently",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "job": {
        "id": 1,
        "title": "Web Development Project",
        "budget": 2500,
        "status": "OPEN",
        "client": {
          "id": 1,
          "name": "John Doe",
          "email": "john@example.com"
        }
      },
      "freelancer": {
        "id": 2,
        "name": "Jane Smith",
        "email": "jane@example.com"
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 5,
    "pages": 1
  }
}
```

### POST /bids

Create a new bid (requires FREELANCER role).

**Request Body:**

```json
{
  "jobId": 1,
  "amount": 2000,
  "message": "I can complete this project efficiently and on time"
}
```

**Response:**

```json
{
  "message": "Bid created successfully",
  "bid": {
    "id": 1,
    "amount": 2000,
    "message": "I can complete this project efficiently and on time",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "job": {
      "id": 1,
      "title": "Web Development Project",
      "budget": 2500,
      "status": "OPEN",
      "client": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com"
      }
    },
    "freelancer": {
      "id": 2,
      "name": "Jane Smith",
      "email": "jane@example.com"
    }
  }
}
```

### GET /bids/:id

Get a specific bid by ID (requires authentication).

**Response:**

```json
{
  "message": "Bid retrieved successfully",
  "bid": {
    "id": 1,
    "amount": 2000,
    "message": "I can complete this project efficiently",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "job": {
      "id": 1,
      "title": "Web Development Project",
      "budget": 2500,
      "status": "OPEN",
      "client": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com"
      }
    },
    "freelancer": {
      "id": 2,
      "name": "Jane Smith",
      "email": "jane@example.com"
    }
  }
}
```

### PUT /bids/:id

Update a bid (requires authentication - only bid owner or admin).

**Request Body:**

```json
{
  "amount": 1800, // Optional
  "message": "Updated bid message" // Optional
}
```

**Response:**

```json
{
  "message": "Bid updated successfully",
  "bid": {
    "id": 1,
    "amount": 1800,
    "message": "Updated bid message",
    "job": {
      "id": 1,
      "title": "Web Development Project",
      "budget": 2500,
      "status": "OPEN",
      "client": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com"
      }
    },
    "freelancer": {
      "id": 2,
      "name": "Jane Smith",
      "email": "jane@example.com"
    }
  }
}
```

### DELETE /bids/:id

Delete a bid (requires authentication - only bid owner or admin).

**Response:**

```json
{
  "message": "Bid deleted successfully"
}
```

### GET /bids/job/:jobId

Get all bids for a specific job (requires authentication).

**Query Parameters:** Same as GET /bids

**Response:** Same format as GET /bids

### GET /bids/freelancer/my-bids

Get bids made by the current freelancer (requires FREELANCER role).

**Query Parameters:** Same as GET /bids

**Response:** Same format as GET /bids

### GET /bids/client/my-job-bids

Get bids on jobs posted by the current client (requires CLIENT role).

**Query Parameters:** Same as GET /bids

**Response:** Same format as GET /bids

---

## Error Responses

### 400 Bad Request

```json
{
  "message": "Invalid inputs",
  "error": {
    "fieldErrors": {
      "email": ["Invalid email format"],
      "password": ["Password must be at least 6 characters"]
    }
  }
}
```

### 401 Unauthorized

```json
{
  "message": "Access token required"
}
```

### 403 Forbidden

```json
{
  "message": "Only clients can create jobs"
}
```

### 404 Not Found

```json
{
  "message": "Job not found"
}
```

### 409 Conflict

```json
{
  "message": "You have already bid on this job"
}
```

### 429 Too Many Requests

```json
{
  "message": "Too many requests from this IP, please try again later"
}
```

### 500 Internal Server Error

```json
{
  "message": "Internal server error"
}
```

---

## Rate Limiting

- **General endpoints**: 100 requests per 15 minutes per IP
- **Authentication endpoints**: 5 requests per 15 minutes per IP

---

## Health Check

### GET /health

Check server status.

**Response:**

```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 3600
}
```
