import { db, route, id, z, fail } from "./api.js";
route("capstones", null, async (_, userId) =>
  (
    await db.capstoneProject.findMany({
      orderBy: { id: "asc" },
      include: { capstoneprogressRows: { where: { userId } } },
    })
  ).map(({ capstoneprogressRows, ...p }) => ({
    ...p,
    done: capstoneprogressRows[0]?.done || [],
  })),
);
route(
  "capstones/check",
  { projectId: id, done: z.array(z.number().int().nonnegative()).max(100) },
  async ({ projectId, done }, userId) => {
    const p = await db.capstoneProject.findUnique({ where: { id: projectId } });
    if (
      !p ||
      done.some((i) => i >= p.steps.length) ||
      new Set(done).size !== done.length
    )
      fail("Invalid step");
    await db.capstoneProgress.upsert({
      where: { userId_projectId: { userId, projectId } },
      create: { userId, projectId, done },
      update: { done },
    });
  },
);
