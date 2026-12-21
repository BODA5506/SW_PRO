import { Router } from "express";
import { signup, login, getMe } from "../controllers/auth.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";

const router = Router();

// Every public registration is always created as role = "customer".
router.post("/signup", signup);
router.post("/register", signup);
router.post("/login", login);
router.get("/me", authenticateToken, getMe);

export default router;
