
import { Router } from "express";

import {
  getAllQuestions,
  getQuestionById,
  saveAnswers,
  getMyAnswers,
} from "../controllers/question.controller.js";

import {
  authenticateToken,
} from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/", getAllQuestions);

router.get("/my-answers", authenticateToken, getMyAnswers);

router.post("/answers", authenticateToken, saveAnswers);

router.get("/:id", getQuestionById);

export default router;
