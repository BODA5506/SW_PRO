
import { prisma } from "../config/prisma.js";

// Convert database question into the Frontend API format.
function formatQuestion(question) {
  const {
    order_num,
    range_min,
    range_max,
    range_step,
    range_default,
    question_options,
    ...otherFields
  } = question;

  return {
    ...otherFields,

    order: order_num,

    ...(question.type === "range" && {
      min: range_min,
      max: range_max,
      step: range_step,
      default: range_default,
    }),

    question_options: question_options.map(option => ({
      id: option.id,
      text: option.text,
      value: option.value,
    })),
  };
}

// Get all questions
export async function GetAllQuestions() {
  const questions = await prisma.questions.findMany({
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

  return questions.map(formatQuestion);
}

// Get question by ID
export async function GetQuestionById(id) {
  const question = await prisma.questions.findUnique({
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

  return question ? formatQuestion(question) : null;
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
          type: true,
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
