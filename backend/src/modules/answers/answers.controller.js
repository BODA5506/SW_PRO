import { asyncHandler } from "../../utils/asyncHandler.js";
import { saveAnswers } from "./answers.service.js";

export const submitAnswers = asyncHandler(async (req, res) => {
  const result = await saveAnswers(req.user.id, req.body.answers);
  res.status(201).json(result);
});
