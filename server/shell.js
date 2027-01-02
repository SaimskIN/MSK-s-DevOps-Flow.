export function replay(lab, commands) {
  const state = structuredClone(lab.initial),
    lines = [];
  let index = 0;
  for (const raw of commands) {
    const c = raw.trim(),
      step = lab.steps[index];
    let out = "Unknown or out of order. Type help.";
    if (c === "help")
      out = [
        "ls",
        "cat runbook.txt",
        "status",
        ...lab.steps.map((s) => s.command),
      ].join("\n");
    else if (c === "status") out = JSON.stringify(state);
    else if (c === "ls") out = Object.keys(state.files).join(" ");
    else if (step && c === step.command) {
      state.flags[step.key] = true;
      state.files["evidence.log"] += step.output + "\n";
      if (step.key === "observation") state.services.observation = step.output;
      if (step.key === "running" || step.key === "recreated")
        state.services.web = step.key === "running" ? "unhealthy" : "healthy";
      if (step.key === "removed") delete state.services.web;
      if (step.key === "patched")
        state.files.Dockerfile = state.files.Dockerfile.replace("/bad", "/");
      if (step.key === "verified") state.services.runbook = "verified";
      out = step.output;
      index++;
    } else if (c.startsWith("cat ") && Object.hasOwn(state.files, c.slice(4)))
      out = state.files[c.slice(4)];
    lines.push(out);
  }
  return {
    lines,
    index,
    state,
    passed:
      lab.steps.every((s) => state.flags[s.key] === true) &&
      state.services.runbook === "verified" &&
      lab.steps.every((s) => state.files["evidence.log"].includes(s.output)) &&
      (!state.files.Dockerfile || state.services.web === "healthy") &&
      !state.files.Dockerfile?.includes("/bad"),
  };
}
