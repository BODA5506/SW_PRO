import { Router } from "express";
import { getRecommendations } from "../controllers/recommendation.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/", authenticateToken, getRecommendations);

export default router;
