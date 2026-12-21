
import { prisma } from "../config/prisma.js";

// Get all questions
export async function GetAllQuestions() {
  return prisma.questions.findMany({
    orderBy: {
      order_num: "asc",
    },
    include: {
      question_options: {
        select: {
          id: true,
          text: true,
          value: true,
        },
      },
    },
  });
}

// Get question by ID
export async function GetQuestionById(id) {
  return prisma.questions.findUnique({
    where: { id },
    include: {
      question_options: {
        select: {
          id: true,
          text: true,
          value: true,
        },
      },
    },
  });
}

// Get user's answers
export async function GetUserAnswers(userId) {
  return prisma.user_answers.findMany({
    where: {
      user_id: userId,
    },
    include: {
      questions: {
        select: {
          id: true,
          text: true,
          category: true,
        },
      },
      question_options: {
        select: {
          id: true,
          text: true,
          value: true,
        },
      },
    },
    orderBy: {
      created_at: "asc",
    },
  });
}
