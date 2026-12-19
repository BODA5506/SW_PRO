import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { signup, login, getMe } from "../controllers/auth.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";

const router = Router();

// Brute-force protection for register/login (30 attempts per 15 minutes per IP).
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { success: false, message: "Too many attempts, please try again later" },
});

// Every public registration is always created as role = "customer".
router.post("/signup", authLimiter, signup);
router.post("/register", authLimiter, signup);
router.post("/login", authLimiter, login);
router.get("/me", authenticateToken, getMe);

export default router;