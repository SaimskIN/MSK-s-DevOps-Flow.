import { db } from "../server/db.js";
import { readFileSync } from "node:fs";
const read = (file) => readFileSync("content/" + file, "utf8");
try {
  for (const name of [
    "tool",
    "day",
    "lab",
    "quiz",
    "question",
    "flashcard",
    "capstoneProject",
  ]) {
    const rows = JSON.parse(read(name + ".json"));
    for (const row of rows) {
      if (name === "tool") row.body = read("tools/" + row.id + ".md");
      if (name === "day") row.reading = read("days/" + row.id + ".md");
      await db[name].upsert({
        where: { id: row.id },
        create: row,
        update: row,
      });
    }
    console.log(name, rows.length);
  }
} finally {
  await db.$disconnect();
}
