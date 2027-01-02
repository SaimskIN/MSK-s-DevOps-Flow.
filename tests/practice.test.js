import test from "node:test";
import assert from "node:assert/strict";
import incidents from "../client/src/incidents.js";
import { commands, simulate } from "../client/src/practiceEngine.js";
import labs from "../content/lab.json" with { type: "json" };
test("independent tasks accept all 40 complete runs", () => {
  for (const job of labs)
    assert.ok(
      simulate(
        job,
        job.steps.map((s) => s.command),
      ).passed,
    );
});
test("all tools support independent investigation, ineffective responses, recovery and verification", () => {
  assert.equal(new Set(incidents.map((j) => j.toolId)).size, 19);
  for (const job of incidents) {
    const [a, b] = job.checks.map((c) => c[0]);
    assert.equal(commands(job).length, 5);
    assert.equal(simulate(job, [job.fix, job.verify]).passed, false);
    assert.equal(simulate(job, [b, a, job.wrong, job.verify]).passed, false);
    assert.equal(simulate(job, [a, b, job.verify, job.fix]).passed, false);
    assert.equal(
      simulate(job, [b, a, job.wrong, job.fix, job.verify]).passed,
      true,
    );
    assert.equal(simulate(job, [a, b, job.fix, job.verify]).passed, true);
  }
});
