// Run against an isolated local database and an API started by this process.
import { spawn, execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
import labs from "../content/lab.json" with { type: "json" };
import quizzes from "../content/quiz.json" with { type: "json" };
import questions from "../content/question.json" with { type: "json" };
const dir = mkdtempSync(tmpdir() + "/devops-path-");
const env = {
  ...process.env,
  NODE_ENV: "test",
  PORT: "43891",
  APP_URL: "http://localhost:5173",
  DATABASE_URL: "file:" + dir + "/smoke.db",
  JWT_SECRET: randomBytes(32).toString("hex"),
};
let server,
  log = "",
  cookie = "";
async function call(path, data, status = 200) {
  const res = await fetch("http://127.0.0.1:43891/api/" + path, {
    method: data ? "POST" : "GET",
    headers: {
      cookie,
      origin: env.APP_URL,
      "content-type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (res.headers.has("set-cookie"))
    cookie = res.headers.get("set-cookie").split(";")[0];
  const json = await res.json();
  assert.equal(
    res.status,
    status,
    path + " " + JSON.stringify(json).slice(0, 110),
  );
  return json;
}
try {
  execFileSync("npx", ["prisma", "db", "push", "--skip-generate"], { env });
  execFileSync("node", ["prisma/seed.js"], { env });
  server = spawn("node", ["server/index.js"], {
    env,
    stdio: ["ignore", "pipe", "inherit"],
  });
  server.stdout.on("data", (b) => (log += b));
  await new Promise((r) => setTimeout(r, 1300));
  const credentials = {
    email: "practice@example.com",
    password: "practice-temp-17",
  };
  const u = await call("auth/signup", {
    ...credentials,
    target: "DevOps",
    name: "Demo",
  });
  assert(!("passwordHash" in u));
  await call("auth/me");
  await call("auth/forgot", { email: u.email });
  const token = log.match(/reset#([a-f0-9]{64})/)[1];
  await call("auth/reset", { token, password: credentials.password });
  await call("auth/me", undefined, 401);
  await call("auth/reset", { token, password: credentials.password }, 400);
  await call("auth/login", credentials);
  await call("days/checkpoint", { dayId: 1 }, 400);
  await call("labs", { dayId: 2 }, 403);
  await call("interviews/start", { toolId: null }, 400);
  for (const lab of labs) {
    const dayId = lab.dayId;
    await call("labs", { dayId });
    await call("labs/check", {
      labId: lab.id,
      commands: lab.steps.map((s) => s.command),
    });
    const quiz = quizzes.find((q) => q.dayId === dayId);
    await call("quizzes", { dayId, answers: quiz.items.map((q) => q.correct) });
    await call("days/checkpoint", { dayId });
  }
  const cards = await call("flashcards");
  await call("flashcards/review", { cardId: cards[0].id, grade: "Good" });
  assert.equal((await call("flashcards")).length, cards.length - 1);
  for (const toolId of [1, null]) {
    let s = await call("interviews/start", { toolId });
    while (!s.finished) {
      const questionId = s.question.id;
      s = await call("interviews/answer", {
        sessionId: s.id,
        questionId,
        response: questions.find((q) => q.id === questionId).answer,
      });
    }
    assert.equal(s.score, 10);
  }
  assert.equal((await call("interviews")).length, 2);
  for (const p of await call("capstones"))
    await call("capstones/check", {
      projectId: p.id,
      done: p.steps.map((_, i) => i),
    });
  assert.equal((await call("progress")).score, 100);
  await call("auth/logout", {});
  await call("auth/me", undefined, 401);
  console.log(
    "Passed authentication, 40 checkpoints, reviews, mocks, capstones and 100% readiness",
  );
} finally {
  server?.kill();
  rmSync(dir, { recursive: true, force: true });
}
