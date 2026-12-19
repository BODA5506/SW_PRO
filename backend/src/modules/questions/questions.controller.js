import { asyncHandler } from "../../utils/asyncHandler.js";
import { getAllQuestions } from "./questions.service.js";

export const listQuestions = asyncHandler(async (req, res) => {
  const questions = await getAllQuestions();
  res.json(questions);
});
