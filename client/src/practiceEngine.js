import { replay } from "../../server/shell.js";

export function simulate(job, lines) {
  if (job.steps) {
    const result = replay(job, lines);
    return {
      passed: result.passed,
      output: result.lines,
      flags: job.steps.map((_, i) => i < result.index),
      hints: job.steps.map((s) => s.command),
    };
  }
  const flags = [false, false, false, false],
    output = [];
  const { checks, fix, wrong, verify } = job;
  for (const raw of lines) {
    const c = raw.trim(),
      index = checks.findIndex(([cmd]) => cmd === c);
    let answer;
    if (index >= 0) {
      flags[index] = true;
      answer = checks[index][flags[2] ? 2 : 1];
    } else if (c === verify) {
      flags[3] = flags[2];
      answer = flags[2] ? job.success : job.failure;
    } else if (c === wrong)
      answer = flags[2]
        ? "No further changes needed. Verify recovery."
        : job.warning;
    else if (c === fix) {
      if (!flags[0] || !flags[1])
        answer =
          "Change on hold. Collect both diagnostic observations before modifying the service.";
      else if (flags[2]) answer = "Change already applied. Verify the result.";
      else {
        flags[2] = true;
        answer = job.change;
      }
    } else
      answer =
        "Command outside this simulation. Type help for supported commands.";
    output.push(answer);
  }
  return {
    flags,
    output,
    passed: flags.every(Boolean),
    hints: [checks[0][0], checks[1][0], fix, verify],
  };
}
export function commands(job) {
  return [
    ...new Set(
      job.steps
        ? job.steps.map((x) => x.command)
        : [...job.checks.map((x) => x[0]), job.fix, job.wrong, job.verify],
    ),
  ].sort();
}
