
import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";

import { prisma } from "../src/config/prisma.js";
import app from "../src/app.js";

test("POST /api/answers should save answers and GET /api/questions/my-answers should retrieve them", async (t) => {
  let server;
  let userId;

  t.after(async () => {
    try {
      if (server) {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
      }

      if (userId) {
        await prisma.user_answers.deleteMany({
          where: { user_id: userId },
        });

        await prisma.users.delete({
          where: { id: userId },
        });
      }
    } finally {
      await prisma.$disconnect();
    }
  });

  // Find a real question that has at least one valid option.
  const question = await prisma.questions.findFirst({
    where: {
      question_options: {
        some: {},
      },
    },
    orderBy: {
      order_num: "asc",
    },
    include: {
      question_options: {
        take: 1,
        select: {
          id: true,
        },
      },
    },
  });

  assert.ok(question, "Testing database must contain a question with an option");

  // Create a temporary test user.
  const user = await prisma.users.create({
    data: {
      name: "Integration Test User",
      email: `integration-${randomUUID()}@example.com`,
      password_hash: "integration-test-only",
      role: "customer",
    },
  });

  userId = user.id;

  // Generate a valid JWT using the application's secret.
  const token = jwt.sign(
    { userId: user.id },
    process.env.JWT_SECRET,
    { expiresIn: "5m" }
  );

  // Start the application on an available port.
  server = app.listen(0);

  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  // Save an answer.
  const saveResponse = await fetch(`${baseUrl}/api/answers`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      answers: [
        {
          question_id: question.id,
          option_ids: [question.question_options[0].id],
        },
      ],
    }),
  });

  const saveData = await saveResponse.json();

  assert.equal(saveResponse.status, 201);
  assert.equal(saveData.success, true);
  assert.equal(saveData.total_questions, 1);

  // Retrieve the saved answers.
  const getResponse = await fetch(
    `${baseUrl}/api/questions/my-answers`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const getData = await getResponse.json();

  assert.equal(getResponse.status, 200);
  assert.equal(getData.success, true);
  assert.ok(getData.count >= 1);

  const savedAnswer = getData.answers.find(
    (answer) =>
      answer.user_id === user.id &&
      answer.question_id === question.id
  );

  assert.ok(savedAnswer, "Saved answer should be returned");
  assert.equal(
    savedAnswer.option_id,
    question.question_options[0].id
  );
});
