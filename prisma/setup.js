import dotenv from "dotenv";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
dotenv.config({ path: "server/.env" });
const pg = process.env.DATABASE_URL?.startsWith("postgres");
const schema = pg ? "prisma/postgres.prisma" : "prisma/schema.prisma";
if (pg)
  fs.writeFileSync(
    schema,
    fs
      .readFileSync("prisma/schema.prisma", "utf8")
      .replace('"sqlite"', '"postgresql"'),
  );
for (const args of [["generate"], ["db", "push", "--skip-generate"]])
  execFileSync("npx", ["prisma", ...args, "--schema", schema], {
    stdio: "inherit",
  });
