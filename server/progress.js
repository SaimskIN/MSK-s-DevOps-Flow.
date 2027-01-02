import { db, route } from "./api.js";
route("progress", null, async (_, userId) => {
  const where = { userId },
    passed = { userId, passed: true };
  const [days, checks, labs, quizzes, answers, projects, tools] =
    await Promise.all([
      db.day.findMany({ orderBy: { id: "asc" } }),
      db.checkpoint.findMany({ where }),
      db.labAttempt.findMany({
        where: passed,
        select: { lab: { select: { dayId: true } } },
      }),
      db.quizAttempt.findMany({
        where: passed,
        select: { quiz: { select: { dayId: true } } },
      }),
      db.interviewAnswer.findMany({
        where: { session: { userId, finished: { not: null } } },
        include: { question: true },
        orderBy: { id: "desc" },
      }),
      db.capstoneProject.findMany({
        include: { capstoneprogressRows: { where } },
      }),
      db.tool.findMany({ orderBy: { id: "asc" } }),
    ]);
  const lab = new Set(labs.map((x) => x.lab.dayId)),
    quiz = new Set(quizzes.map((x) => x.quiz.dayId));
  const total = projects.reduce((n, p) => n + p.steps.length, 0),
    complete = projects.reduce(
      (n, p) => n + (p.capstoneprogressRows[0]?.done.length || 0),
      0,
    );
  const done = checks.length,
    next = days.find((d) => !checks.some((c) => c.dayId === d.id));
  const dayKey = (date) => Math.floor((+date + 19800000) / 86400000);
  const dates = new Set(checks.map((c) => dayKey(c.at)));
  let cursor = dayKey(Date.now()),
    streak = 0;
  if (!dates.has(cursor)) cursor--;
  while (dates.has(cursor--)) streak++;
  const bars = tools.map((t) => {
    const scope = days.filter(
      (d) => d.toolId === t.id || ([17, 18].includes(t.id) && d.id === 37),
    );
    const recent = answers.filter((a) => a.question.toolId === t.id);
    const group = recent.filter((a) => a.sessionId === recent[0]?.sessionId);
    const interview =
      (group.reduce((n, a) => n + a.score, 0) / (group.length || 1)) * 10;
    const rate = (set) =>
      scope.filter((d) => set.has(d.id)).length / (scope.length || 1);
    return {
      name: t.name,
      id: t.id,
      interview,
      value: Math.round(35 * rate(lab) + 30 * rate(quiz) + 0.35 * interview),
    };
  });
  const mock = bars.reduce((n, t) => n + t.interview, 0) / (bars.length || 1);
  const score = Math.round(
    (35 * lab.size + 25 * quiz.size) / days.length +
      0.25 * mock +
      (15 * complete) / (total || 1),
  );
  const path = next
    ? (!lab.has(next.id) ? "day/" : !quiz.has(next.id) ? "quiz/" : "day/") +
      next.id
    : complete < total
      ? "capstones"
      : "interviews";
  return {
    score,
    done,
    streak,
    bars,
    total: days.length,
    lab: lab.size,
    quiz: quiz.size,
    mock: Math.round(mock),
    complete,
    steps: total,
    path,
    next: next && {
      id: next.id,
      title: next.title,
      phase: next.phase,
      action: !lab.has(next.id)
        ? "Study & practice"
        : !quiz.has(next.id)
          ? "Take quiz"
          : "Complete checkpoint",
    },
  };
});
