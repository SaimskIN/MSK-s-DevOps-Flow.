import { route, db, id, z, fail } from "./api.js";
import { requireDay } from "./course.js";
import { replay } from "./shell.js";
route("labs", { dayId: id }, async ({ dayId }, userId) => {
  await requireDay(dayId, userId);
  const lab = await db.lab.findUnique({ where: { dayId } });
  return {
    ...lab,
    attempts: await db.labAttempt.count({ where: { userId, labId: lab.id } }),
  };
});
route(
  "labs/check",
  { labId: id, commands: z.array(z.string().max(300)).max(150) },
  async ({ labId, commands }, userId) => {
    const lab = await db.lab.findUnique({ where: { id: labId } });
    if (!lab) fail("Invalid lab");
    await requireDay(lab.dayId, userId);
    const { passed } = replay(lab, commands);
    await db.labAttempt.create({ data: { labId, commands, userId, passed } });
    return { passed };
  },
);
