
import { z } from "zod";

import {
  GetAllQuestions,
  GetQuestionById,
  GetUserAnswers,
} from "../models/question.model.js";

import { prisma } from "../config/prisma.js";

// Validation: supports both option answers and range answers.
const answersSchema = z.object({
  answers: z.array(
    z.object({
      question_id: z.number().int().positive(),
      option_ids: z.array(
        z.number().int().positive()
      ).max(3).default([]),
      value: z.number().finite().nullable().optional(),
    })
  ).min(1),
});

// GET ALL QUESTIONS
export async function getAllQuestions(req, res) {
  try {
    const questions = await GetAllQuestions();

    return res.status(200).json({
      success: true,
      count: questions.length,
      questions,
    });
  } catch (error) {
    console.error("Get Questions Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not retrieve questions",
    });
  }
}

// GET QUESTION BY ID
export async function getQuestionById(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid question ID",
      });
    }

    const question = await GetQuestionById(id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found",
      });
    }

    return res.status(200).json({
      success: true,
      question,
    });
  } catch (error) {
    console.error("Get Question Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not retrieve question",
    });
  }
}

// SAVE USER ANSWERS
export async function saveAnswers(req, res) {
  try {
    const validation = answersSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid answers data",
        errors: validation.error.issues,
      });
    }

    const { answers } = validation.data;
    const userId = req.user.id;

    // Prevent duplicate question IDs.
    const questionIds = answers.map(
      answer => answer.question_id
    );

    if (new Set(questionIds).size !== questionIds.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate question IDs are not allowed",
      });
    }

    // Prevent duplicate option IDs.
    for (const answer of answers) {
      if (
        new Set(answer.option_ids).size !==
        answer.option_ids.length
      ) {
        return res.status(400).json({
          success: false,
          message: "Duplicate option IDs are not allowed",
        });
      }
    }

    await prisma.$transaction(
      async (tx) => {
        const records = [];

        // Validate each answer against its question.
        for (const answer of answers) {
          const question = await tx.questions.findUnique({
            where: {
              id: answer.question_id,
            },
            include: {
              question_options: {
                select: {
                  id: true,
                },
              },
            },
          });

          if (!question) {
            const error = new Error("Question not found");
            error.status = 404;
            throw error;
          }

          // RANGE QUESTION
          if (question.type === "range") {
            if (
              answer.option_ids.length !== 0 ||
              answer.value === undefined ||
              answer.value === null
            ) {
              const error = new Error(
                "Range questions require a numeric value and no options"
              );
              error.status = 400;
              throw error;
            }

            if (
              (question.range_min !== null &&
                answer.value < question.range_min) ||
              (question.range_max !== null &&
                answer.value > question.range_max)
            ) {
              const error = new Error(
                "Range value is outside the allowed limits"
              );
              error.status = 400;
              throw error;
            }

            records.push({
              user_id: userId,
              question_id: answer.question_id,
              option_id: null,
              answer_value: answer.value,
            });

            continue;
          }

          // NON-RANGE QUESTIONS
          if (
            answer.option_ids.length === 0 ||
            (answer.value !== undefined && answer.value !== null)
          ) {
            const error = new Error(
              "Option questions require option IDs and cannot have a numeric value"
            );
            error.status = 400;
            throw error;
          }

          const validOptionIds = question.question_options.map(
            option => option.id
          );

          const allOptionsBelongToQuestion =
            answer.option_ids.every(
              id => validOptionIds.includes(id)
            );

          if (!allOptionsBelongToQuestion) {
            const error = new Error(
              "Invalid option for this question"
            );
            error.status = 400;
            throw error;
          }

          for (const optionId of answer.option_ids) {
            records.push({
              user_id: userId,
              question_id: answer.question_id,
              option_id: optionId,
              answer_value: null,
            });
          }
        }

        // Replace previous answers for this user.
        await tx.user_answers.deleteMany({
          where: {
            user_id: userId,
          },
        });

        // Save new answers.
        await tx.user_answers.createMany({
          data: records,
        });
      },
      {
        maxWait: 20000,
        timeout: 30000,
      }
    );

    return res.status(201).json({
      success: true,
      message: "Answers saved",
      total_questions: answers.length,
    });

  } catch (error) {
    console.error("Save Answers Error:", error);

    return res.status(error.status || 500).json({
      success: false,
      message: error.status
        ? error.message
        : "Could not save answers",
    });
  }
}

// GET MY ANSWERS
export async function getMyAnswers(req, res) {
  try {
    const answers = await GetUserAnswers(req.user.id);

    return res.status(200).json({
      success: true,
      count: answers.length,
      answers,
    });
  } catch (error) {
    console.error("Get User Answers Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not retrieve your answers",
    });
  }
}
