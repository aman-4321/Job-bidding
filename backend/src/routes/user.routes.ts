import express from "express";
import {
  changePassword,
  getCurrentUser,
  updateUser,
  userLogout,
  userSignin,
  userSignup,
} from "../controller/user.controller";
import { requireAuth } from "../middleware/middleware";

export const userRouter = express.Router();

userRouter.post("/signup", userSignup);
userRouter.post("/signin", userSignin);

// Protected routes (authentication required)
userRouter.post("/logout", requireAuth, userLogout);
userRouter.get("/me", requireAuth, getCurrentUser);
userRouter.put("/profile", requireAuth, updateUser);
userRouter.put("/change-password", requireAuth, changePassword);
