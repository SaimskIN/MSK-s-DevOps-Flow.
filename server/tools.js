import { route, db } from "./api.js";
route("tools", null, async () => {
  const days = await db.day.findMany();
  return (await db.tool.findMany({ orderBy: { id: "asc" } })).map((t) => ({
    ...t,
    labs: days
      .filter(
        (d) => d.toolId === t.id || ([17, 18].includes(t.id) && d.id === 37),
      )
      .map((d) => d.id)
      .sort((a, b) => a - b),
  }));
});
