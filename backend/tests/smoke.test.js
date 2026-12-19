import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";

test("scoped backend launches and validates requests without a live database", { timeout: 15000 }, async () => {
  const probe = createServer();
  probe.listen(0, "127.0.0.1");
  await once(probe, "listening");
  const port = probe.address().port;
  await new Promise(resolve => probe.close(resolve));

  const child = spawn(process.execPath, ["src/server.js"], {
    env: {
      ...process.env,
      DATABASE_URL: "postgresql://placeholder:placeholder@localhost:5432/placeholder?sslmode=require",
      JWT_SECRET: "local-validation-not-a-real-secret-12345678",
      PORT: String(port),
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  try {
    let output = "";
    let errors = "";
    child.stderr.on("data", data => { errors += data; });
    await new Promise((resolve, reject) => {
      child.stdout.on("data", data => {
        output += data;
        if (output.includes("Backend running")) resolve();
      });
      child.once("error", reject);
      child.once("exit", code => reject(new Error(`Server exited (${code}): ${errors}`)));
    });

    const cases = [
      ["GET", "/health", undefined, 200],
      ["POST", "/api/auth/register", {}, 400],
      ["POST", "/api/auth/signup", {}, 400],
      ["POST", "/api/auth/login", {}, 400],
      ["GET", "/api/auth/me", undefined, 401],
      ["GET", "/api/questions/0", undefined, 400],
      ["POST", "/api/questions/answers", { answers: [] }, 401],
      ["GET", "/api/questions/my-answers", undefined, 401],
      ["GET", "/api/cars?year=invalid", undefined, 400],
      ["GET", "/api/cars/0", undefined, 400],
      ["GET", "/api/admin/users", undefined, 404],
      ["GET", "/api/showrooms", undefined, 404],
      ["GET", "/api/showroom-cars", undefined, 404],
      ["POST", "/api/recommendations", {}, 404],
    ];

    // Malformed JSON must return 400 (not 500)
    const bad = await fetch(`http://127.0.0.1:${port}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{not valid json",
    });
    assert.equal(bad.status, 400, "malformed JSON");
    await bad.json();

    for (const [method, path, body, expected] of cases) {
      const response = await fetch(`http://127.0.0.1:${port}${path}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      assert.equal(response.status, expected, `${method} ${path}`);
      await response.json();
    }
  } finally {
    child.kill();
    if (child.exitCode === null && child.signalCode === null) await once(child, "exit");
  }
});
