import { route, id, db, fail } from "./api.js";
import { unlocked } from "./rules.js";
export async function requireDay(day, userId) {
  if (!(await db.day.findUnique({ where: { id: day } }))) fail("Unknown day");
  if (
    !unlocked(
      day,
      (await db.checkpoint.findMany({ where: { userId } })).map((x) => x.dayId),
    )
  )
    fail("Complete the previous checkpoint first", 403);
}
route("days", null, async (_, userId) => {
  const done = (await db.checkpoint.findMany({ where: { userId } })).map(
    (x) => x.dayId,
  );
  return (await db.day.findMany({ orderBy: { id: "asc" } })).map((d) => ({
    ...d,
    reading: unlocked(d.id, done) ? d.reading : null,
    done: done.includes(d.id),
  }));
});
route("days/checkpoint", { dayId: id }, async ({ dayId }, userId) => {
  await requireDay(dayId, userId);
  const where = { userId, passed: true };
  if (
    !(await db.labAttempt.count({ where: { ...where, lab: { dayId } } })) ||
    !(await db.quizAttempt.count({ where: { ...where, quiz: { dayId } } }))
  )
    fail("Pass both the lab and the quiz first");
  const data = { userId, dayId };
  await db.checkpoint.upsert({
    where: { userId_dayId: data },
    create: data,
    update: {},
  });
});
