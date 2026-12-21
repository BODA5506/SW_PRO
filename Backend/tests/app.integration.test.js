
import test from "node:test";
import assert from "node:assert/strict";

// Test-only environment variables.
process.env.DATABASE_URL ??=
  "postgresql://ci:ci@localhost:5432/smartcar";

process.env.JWT_SECRET ??=
  "ci-only-secret-value-at-least-32-characters-long";

// Import app after setting environment variables.
const { default: app } = await import("../src/app.js");

// Helper to start the app on an available port.
async function startServer() {
  const server = app.listen(0);

  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  const address = server.address();

  return {
    server,
    baseUrl: `http://127.0.0.1:${address.port}`,
  };
}

// Helper to close the server after each test.
function closeServer(server, t) {
  t.after(async () => {
    server.closeAllConnections();
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });
  });
}

// GET /
test("GET / should return 200 and backend message", async (t) => {
  const { server, baseUrl } = await startServer();
  closeServer(server, t);

  const response = await fetch(`${baseUrl}/`);
  const data = await response.json();

  assert.equal(response.status, 200);
  assert.equal(data.success, true);
  assert.equal(data.message, "SmartCar Backend is running");
});

// GET /health
test("GET /health should return healthy status", async (t) => {
  const { server, baseUrl } = await startServer();
  closeServer(server, t);

  const response = await fetch(`${baseUrl}/health`);
  const data = await response.json();

  assert.equal(response.status, 200);
  assert.equal(data.success, true);
  assert.equal(data.status, "healthy");
  assert.ok(data.timestamp);
});

// 404 route
test("Unknown route should return 404", async (t) => {
  const { server, baseUrl } = await startServer();
  closeServer(server, t);

  const response = await fetch(
    `${baseUrl}/this-route-does-not-exist`
  );
  const data = await response.json();

  assert.equal(response.status, 404);
  assert.equal(data.success, false);
  assert.equal(data.message, "Route not found");
});

// Invalid question ID
test("GET /api/questions/abc should return 400 for invalid ID", async (t) => {
  const { server, baseUrl } = await startServer();
  closeServer(server, t);

  const response = await fetch(`${baseUrl}/api/questions/abc`);
  const data = await response.json();

  assert.equal(response.status, 400);
  assert.equal(data.success, false);
  assert.equal(data.message, "Invalid question ID");
});

// Unauthenticated GET answers
test("GET /api/questions/my-answers should reject unauthenticated requests", async (t) => {
  const { server, baseUrl } = await startServer();
  closeServer(server, t);

  const response = await fetch(
    `${baseUrl}/api/questions/my-answers`
  );

  assert.equal(response.status, 401);
});

// Unauthenticated POST answers
test("POST /api/answers should reject unauthenticated requests", async (t) => {
  const { server, baseUrl } = await startServer();
  closeServer(server, t);

  const response = await fetch(`${baseUrl}/api/answers`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      answers: [
        {
          question_id: 1,
          option_ids: [1],
        },
      ],
    }),
  });

  assert.equal(response.status, 401);
});

// GET questions
test("GET /api/questions should return questions from the database", async (t) => {
  const { server, baseUrl } = await startServer();
  closeServer(server, t);

  const response = await fetch(`${baseUrl}/api/questions`);
  const data = await response.json();

  assert.equal(response.status, 200);
  assert.equal(data.success, true);
  assert.ok(Array.isArray(data.questions));
  assert.equal(data.count, data.questions.length);

  for (const question of data.questions) {
    assert.ok(Number.isInteger(question.id));
    assert.ok(typeof question.text === "string");
  }
});
