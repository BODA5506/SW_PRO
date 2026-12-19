import prisma from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";

export async function saveAnswers(userId, answers) {
  const choices = await prisma.choice.findMany({
    where: { id: { in: answers.map((item) => item.choiceId) } },
    select: { id: true, questionId: true },
  });
  const choiceToQuestion = new Map(choices.map((choice) => [choice.id, choice.questionId]));

  for (const { questionId, choiceId } of answers) {
    if (!choiceToQuestion.has(choiceId)) {
      throw new AppError(`Choice not found: ${choiceId}`, 400);
    }
    if (choiceToQuestion.get(choiceId) !== questionId) {
      throw new AppError(`Choice ${choiceId} does not belong to question ${questionId}`, 400);
    }
  }

  await prisma.$transaction(
    answers.map(({ questionId, choiceId }) =>
      prisma.answer.upsert({
        where: { userId_questionId: { userId, questionId } },
        update: { choiceId },
        create: { userId, questionId, choiceId },
      })
    )
  );

  return { saved: answers.length, answers };
}
