import { Router } from "express";

import {
  sendOtp,
  verifyOtp,
  createUser,
  getMe,
} from "../controllers/authentication";

import { auth } from "../middleWare/auth";

const router = Router();

// =======================
// PUBLIC ROUTES
// =======================

// SEND OTP
router.post("/send-otp", sendOtp);

// VERIFY OTP
router.post("/verify-otp", verifyOtp);

// CREATE USER
router.post("/create", createUser);

// =======================
// PROTECTED ROUTES
// =======================

// GET CURRENT USER
router.get("/me", auth, getMe);

export default router;