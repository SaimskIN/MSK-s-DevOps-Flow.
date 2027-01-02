import { replay } from "../server/shell.js";
import labs from "../content/lab.json" with { type: "json" };
import test from "node:test";
import assert from "node:assert/strict";
test("every lab rejects incomplete runs and accepts its solution", () => {
  for (const lab of labs) {
    const commands = lab.steps.map((s) => s.command);
    assert.equal(replay(lab, commands.slice(1)).passed, false);
    assert.equal(replay(lab, commands).passed, true);
  }
});
