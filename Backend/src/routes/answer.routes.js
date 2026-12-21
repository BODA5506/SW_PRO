
import { Router } from "express";

import {
  saveAnswers,
} from "../controllers/question.controller.js";

import {
  authenticateToken,
} from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/", authenticateToken, saveAnswers);

export default router;
