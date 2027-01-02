import { db, route, id, z, fail } from "./api.js";
import { scoreAnswer } from "./rules.js";
const include = {
  interviewanswerRows: {
    include: { question: { include: { tool: { select: { name: true } } } } },
    orderBy: { id: "asc" },
  },
};
route("interviews/bank", null, () =>
  db.question.findMany({ orderBy: { id: "asc" } }),
);
async function view(session) {
  const {
    id,
    scope,
    started,
    finished,
    current,
    ids,
    interviewanswerRows: rows,
  } = session;
  const base = {
    id,
    scope,
    started,
    finished,
    total: ids.length,
    position: rows.length,
  };
  if (!finished) {
    const question = await db.question.findUnique({
      where: { id: ids[rows.length] },
      select: {
        id: true,
        prompt: true,
        level: true,
        type: true,
        tool: { select: { name: true } },
      },
    });
    return {
      ...base,
      question,
      seconds: Math.max(
        0,
        Math.ceil((current.getTime() + 120000 - Date.now()) / 1000),
      ),
    };
  }
  const groups = {};
  const answers = rows.map(({ question: q, score, response, missing }) => {
    const tool = q.tool.name;
    (groups[tool] ??= []).push(score);
    return {
      tool,
      score,
      response,
      missing,
      prompt: q.prompt,
      answer: q.answer,
    };
  });
  const avg = (list) =>
    +(list.reduce((n, x) => n + x, 0) / list.length).toFixed(1);
  return {
    ...base,
    answers,
    score: avg(rows.map((a) => a.score)),
    scores: Object.entries(groups).map(([tool, list]) => ({
      tool,
      score: avg(list),
    })),
  };
}
route("interviews", null, async (_, userId) =>
  Promise.all(
    (
      await db.interviewSession.findMany({
        where: { userId },
        include,
        orderBy: { id: "desc" },
      })
    ).map(view),
  ),
);
route(
  "interviews/start",
  { toolId: id.nullable() },
  async ({ toolId }, userId) => {
    if (
      !toolId &&
      (await db.checkpoint.count({ where: { userId } })) <
        (await db.day.count())
    )
      fail("Finish the roadmap to unlock the full mock");
    const pool = await db.question.findMany({
      where: toolId ? { toolId } : {},
    });
    if (!pool.length) fail("Unknown tool");
    const ids = toolId
      ? pool.map((q) => q.id)
      : [...new Set(pool.map((q) => q.toolId))].map((t) => {
          const group = pool.filter((q) => q.toolId === t);
          return group[Math.floor(Math.random() * group.length)].id;
        });
    const scope = toolId
      ? (await db.tool.findUnique({ where: { id: toolId } })).name
      : "Full mock";
    return view(
      await db.interviewSession.create({
        data: { userId, scope, ids },
        include,
      }),
    );
  },
);
route(
  "interviews/answer",
  { sessionId: id, questionId: id, response: z.string().max(6000) },
  async ({ sessionId, questionId, response }, userId) => {
    const s = await db.interviewSession.findFirst({
      where: { id: sessionId, userId },
      include: { interviewanswerRows: true },
    });
    if (!s || s.finished || s.ids[s.interviewanswerRows.length] !== questionId)
      fail("Refresh to resume your current question");
    const q = await db.question.findUnique({ where: { id: questionId } });
    const now = new Date(),
      late = now - s.current > 123000;
    const result = scoreAnswer(late ? "" : response, q.keyPoints);
    return view(
      await db.interviewSession.update({
        where: { id: sessionId },
        data: {
          current: now,
          finished: s.ids.at(-1) === questionId ? now : null,
          interviewanswerRows: {
            create: {
              questionId,
              response: late ? "[Time expired]" : response,
              ...result,
            },
          },
        },
        include,
      }),
    );
  },
);
