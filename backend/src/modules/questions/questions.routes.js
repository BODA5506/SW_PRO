import { Router } from "express";
import { listQuestions } from "./questions.controller.js";

const router = Router();

router.get("/", listQuestions);

export default router;
