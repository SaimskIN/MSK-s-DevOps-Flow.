import test from "node:test";
import assert from "node:assert/strict";
import { unlocked } from "../server/rules.js";
test("only the previous checkpoint unlocks a day", () => {
  assert.equal(unlocked(1, []), true);
  assert.equal(unlocked(0, []), false);
  assert.equal(unlocked(3, [1]), false);
  assert.equal(unlocked(40, [39]), true);
});
import { scoreAnswer } from "../server/rules.js";
import bank from "../content/question.json" with { type: "json" };
test("case, synonyms, boundaries and missing points", () => {
  assert.deepEqual(
    scoreAnswer("ROLL BACK! planet", ["rollback|roll back", "plan"]),
    { score: 5, missing: ["plan"] },
  );
  assert.equal(scoreAnswer("", ["plan"]).score, 0);
  for (const q of bank)
    assert.equal(scoreAnswer(q.answer, q.keyPoints).score, 10, q.prompt);
});
