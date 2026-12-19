import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { submitAnswers } from "./answers.controller.js";
import { submitAnswersBody } from "./answers.validators.js";

const router = Router();

router.post("/", authenticate, validate({ body: submitAnswersBody }), submitAnswers);

export default router;
