import dotenv from "dotenv";
import jwt, { JwtPayload } from "jsonwebtoken";
import { NextFunction, Request, Response } from "express";
import { prisma } from "../db";
import { UserRole } from "../../prisma/generated/prisma";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

declare global {
  namespace Express {
    interface Request {
      userId?: number;
      user?: {
        id: number;
        email: string;
        name: string;
        role: UserRole;
      };
    }
  }
}

interface AuthMiddlewareOptions {
  requiredRoles?: UserRole[];
  allowAll?: boolean;
}

export const authMiddleware = (options: AuthMiddlewareOptions = {}) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader?.startsWith("Bearer ")
        ? authHeader.substring(7)
        : req.cookies.token;

      if (!token) {
        return res.status(401).json({
          message: "Access token required",
        });
      }

      const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload & {
        userId: number;
        role: UserRole;
      };

      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: { id: true, email: true, name: true, role: true },
      });

      if (!user) {
        return res.status(401).json({
          message: "User not found",
        });
      }

      if (!options.allowAll && options.requiredRoles) {
        if (!options.requiredRoles.includes(user.role)) {
          return res.status(403).json({
            message: "Insufficient permissions",
            required: options.requiredRoles,
            current: user.role,
          });
        }
      }

      req.userId = user.id;
      req.user = user;

      next();
    } catch (err) {
      console.error("Authentication error:", err);

      if (err instanceof jwt.TokenExpiredError) {
        return res.status(401).json({
          message: "Token expired",
        });
      }

      if (err instanceof jwt.JsonWebTokenError) {
        return res.status(401).json({
          message: "Invalid token",
        });
      }

      return res.status(500).json({
        message: "Authentication failed",
      });
    }
  };
};

// Convenience middleware functions for common use cases
export const requireAuth = authMiddleware({ allowAll: true });
export const requireClient = authMiddleware({
  requiredRoles: [UserRole.CLIENT],
});
export const requireFreelancer = authMiddleware({
  requiredRoles: [UserRole.FREELANCER],
});
export const requireAdmin = authMiddleware({ requiredRoles: [UserRole.ADMIN] });
export const requireClientOrAdmin = authMiddleware({
  requiredRoles: [UserRole.CLIENT, UserRole.ADMIN],
});
export const requireFreelancerOrAdmin = authMiddleware({
  requiredRoles: [UserRole.FREELANCER, UserRole.ADMIN],
});
