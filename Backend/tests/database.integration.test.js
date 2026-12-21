
import test from "node:test";
import assert from "node:assert/strict";

import { prisma } from "../src/config/prisma.js";

test("Prisma should connect to the testing database and read questions", async (t) => {
  t.after(async () => {
    await prisma.$disconnect();
  });

  const questions = await prisma.questions.findMany({
    take: 5,
    orderBy: {
      order_num: "asc",
    },
    select: {
      id: true,
      text: true,
      category: true,
      type: true,
    },
  });

  assert.ok(Array.isArray(questions));

  for (const question of questions) {
    assert.ok(Number.isInteger(question.id));
    assert.ok(typeof question.text === "string");
  }
});
