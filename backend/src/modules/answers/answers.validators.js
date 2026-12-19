import { z } from "zod";

const answerItem = z.object({
  questionId: z.string().uuid(),
  choiceId: z.string().uuid(),
});

export const submitAnswersBody = z.object({
  answers: z
    .array(answerItem)
    .min(1)
    .max(100)
    .refine(
      (items) => new Set(items.map((item) => item.questionId)).size === items.length,
      "Each question can be answered only once"
    ),
});
