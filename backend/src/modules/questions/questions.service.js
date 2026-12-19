import prisma from "../../config/db.js";

export async function getAllQuestions() {
  return prisma.question.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    include: {
      choices: { orderBy: { order: "asc" } },
    },
  });
}
