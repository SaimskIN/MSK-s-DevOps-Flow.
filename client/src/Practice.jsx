import React, { useRef, useState, useEffect } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import "@xterm/xterm/css/xterm.css";
import {
  ArrowRight,
  Shuffle,
  TerminalSquare,
  CheckCircle2,
  ChevronLeft,
} from "lucide-react";
import incidents from "./incidents";
import labs from "../../content/lab.json";
import days from "../../content/day.json";
import tools from "../../content/tool.json";
import { commands, simulate } from "./practiceEngine";
import "./practice.css";
const names = Object.fromEntries(tools.map((t) => [t.id, t.name]));
const jobs = [
  ...incidents.map((t) => ({ ...t, slug: "incident-" + t.toolId })),
  ...labs.map((l) => {
    const d = days.find((d) => d.id === l.dayId);
    return {
      ...l,
      title: d.title,
      brief: l.scenario,
      slug: "task-" + l.id,
      toolId: d.toolId,
    };
  }),
];
const read = (k) => {
  try {
    return JSON.parse(localStorage.getItem(k)) || {};
  } catch {
    return {};
  }
};
const clock = (n) =>
  String(Math.floor(n / 60)).padStart(2, "0") +
  ":" +
  String(n % 60).padStart(2, "0");
export default function Practice() {
  const { slug } = useParams(),
    [query, set] = useSearchParams();
  const key = "practice:v1:browser";
  const [history, H] = useState(() => read(key));
  const update = (slug, item) => {
    const next = { ...history, [slug]: item };
    H(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  };
  const job = jobs.find((j) => j.slug === slug),
    mode = query.get("mode") || "incident",
    tool = query.get("tool") || "",
    q = query.get("q") || "";
  const list = jobs.filter(
    (j) =>
      j.slug.startsWith(mode) &&
      (!tool || j.toolId === +tool) &&
      [j.title, names[j.toolId], j.brief]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  function filter(k, v) {
    const p = new URLSearchParams(query);
    v ? p.set(k, v) : p.delete(k);
    set(p, { replace: true });
  }
  if (job)
    return (
      <Session
        key={slug}
        job={job}
        old={history[slug] || {}}
        update={(item) => update(slug, item)}
        back={
          "/practice?" +
          (query.toString() || (job.steps ? "mode=task" : "mode=incident"))
        }
      />
    );
  return (
    <div className="practice">
      <small>SELF-PACED • ALL TOOLS UNLOCKED</small>
      <h1>Practice on your own</h1>
      <p>
        Choose a ticket and investigate it yourself, or practise a specific
        task. These simulations run in your browser. Your roadmap stays
        separate.
      </p>
      <div className="pfilter">
        <button
          className={mode === "incident" ? "" : "ghost"}
          onClick={() => filter("mode", "incident")}
        >
          Incidents · 19
        </button>
        <button
          className={mode === "task" ? "" : "ghost"}
          onClick={() => filter("mode", "task")}
        >
          Hands-on tasks · 40
        </button>
      </div>
      <div className="pick">
        <select
          aria-label="Tool"
          value={tool}
          onChange={(e) => filter("tool", e.target.value)}
        >
          <option value="">All tools</option>
          {tools.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <input
          aria-label="Search"
          value={q}
          onChange={(e) => filter("q", e.target.value)}
          placeholder="Search by tool or symptom…"
        />
        {!!list.length && (
          <Link
            className="btn"
            to={
              "/practice/" +
              list[Math.floor(Math.random() * list.length)].slug +
              "?" +
              query
            }
          >
            <Shuffle size={16} /> Surprise me
          </Link>
        )}
      </div>
      <p>
        {list.filter((j) => history[j.slug]?.passed).length} of {list.length}{" "}
        completed in this view · Progress saved in this browser
      </p>
      {!list.length && <button onClick={() => set({})}>Clear filters</button>}
      <div className="ticketList">
        {list.map((j) => {
          const record = history[j.slug];
          return (
            <Link
              className="panel ticket"
              key={j.slug}
              to={"/practice/" + j.slug + "?" + query}
            >
              <div className="flex justify-between items-center">
                <small>{names[j.toolId]}</small>
                {record?.passed ? (
                  <CheckCircle2 color="#00846f" />
                ) : (
                  <span className={"badge " + j.priority}>
                    {j.priority || "Task"}
                  </span>
                )}
              </div>
              <h2>{j.title}</h2>
              <p>{j.brief}</p>
              {record?.tries > 0 && (
                <small className="mb-2">
                  Runs · {record.tries}{" "}
                  {record.best ? " / Best · " + record.best + " commands" : ""}
                </small>
              )}
              <b>
                {record?.lines?.length && !record.finished
                  ? "Resume"
                  : record?.passed
                    ? "Practise again"
                    : record?.lines?.length
                      ? "Resume"
                      : "Start"}{" "}
                <ArrowRight size={17} />
              </b>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
function Session({ job, old, update, back }) {
  const [reveal, show] = useState(false);
  const mount = useRef(),
    term = useRef(),
    field = useRef(),
    cursor = useRef(0);
  const continuing = old.lines?.length && !old.finished;
  const [lines, L] = useState(continuing ? old.lines : []),
    [hints, H] = useState(continuing ? old.hints || 0 : 0),
    [elapsed, T] = useState(continuing ? old.seconds || 0 : 0),
    [tries, A] = useState((old.tries || 0) - Number(Boolean(continuing))),
    [running, R] = useState(false);
  const state = simulate(job, lines),
    incident = !job.steps,
    options = commands(job);
  const goals = incident
    ? [
        "Collect two observations in either order",
        "Apply a targeted fix",
        "Verify recovery after the change",
      ]
    : job.steps.map((t) => t.task);
  const flags = incident
    ? [state.flags[0] && state.flags[1], ...state.flags.slice(2)]
    : state.flags;
  const next = state.flags.indexOf(false);
  const boot = () => {
    term.current.reset();
    term.current.writeln(
      "DevOps Path • simulated shell\r\nType help for the command list. Use ↑ to recall a command.",
    );
    lines.forEach((c, i) =>
      term.current.writeln("$ " + c + "\r\n" + state.output[i]),
    );
  };
  useEffect(() => {
    const t = new Terminal({
        convertEol: true,
        fontSize: 14,
        disableStdin: true,
        scrollback: 1000,
        theme: {
          background: "#101b30",
          foreground: "#dbeafe",
          cursor: "#101b30",
        },
      }),
      fit = new FitAddon();
    term.current = t;
    t.loadAddon(fit);
    t.open(mount.current);
    const observer = new ResizeObserver(() => {
      if (mount.current?.clientWidth) fit.fit();
    });
    observer.observe(mount.current);
    fit.fit();
    boot();
    cursor.current = lines.length;
    return () => {
      observer.disconnect();
      t.dispose();
    };
  }, []);
  useEffect(() => {
    if (!running || state.passed) return;
    const timer = setInterval(() => T((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [running, state.passed]);
  function run(e) {
    e.preventDefault();
    const c = field.current.value.trim();
    if (!c || state.passed) return;
    field.current.value = "";
    field.current.focus();
    const t = term.current;
    if (c === "clear") {
      t.clear();
      return;
    }
    t.writeln("$ " + c.replace(/[\x00-\x1f\x7f-\x9f]/g, ""));
    if (c === "help") {
      t.writeln(options.join("\r\n"));
      return;
    }
    if (c === "history") {
      t.writeln(lines.join("\r\n"));
      return;
    }
    if (!running) R(true);
    if (
      !options.includes(c) &&
      (incident || !["ls", "cat runbook.txt", "status"].includes(c))
    ) {
      t.writeln("Unsupported command. Use help for this exercise.");
      return;
    }
    if (lines.length >= 150) {
      t.writeln("Session limit reached. Restart the exercise.");
      return;
    }
    const list = [...lines, c],
      result = simulate(job, list);
    show(false);
    L(list);
    cursor.current = list.length;
    t.writeln(result.output.at(-1));
    if (result.passed)
      t.writeln("✓ " + (incident ? "Incident resolved" : "Task complete"));
    update({
      lines: list,
      tries: tries + 1,
      hints,
      seconds: elapsed,
      finished: result.passed,
      passed: result.passed || old.passed,
      best: result.passed
        ? Math.min(old.best ?? Infinity, list.length)
        : old.best,
    });
  }
  function reset() {
    A(tries + Number(!!lines.length));
    show(false);
    L([]);
    T(0);
    H(0);
    R(false);
    cursor.current = 0;
    field.current.value = "";
    term.current.reset();
    term.current.writeln("Clean sandbox • type help to list commands.");
    update({
      ...old,
      lines: [],
      hints: 0,
      seconds: 0,
      tries: tries + Number(!!lines.length),
    });
    field.current.focus();
  }
  return (
    <div className="practice">
      <Link to={back} className="flex items-center">
        <ChevronLeft size={17} /> All practice
      </Link>
      <div className="ticketHead">
        <small>
          {names[job.toolId]} • {job.priority || "TASK"} • SIMULATION
        </small>
        <b>
          {clock(elapsed)} · {lines.length} commands
        </b>
      </div>
      <h1>{job.title}</h1>
      <p>{job.brief}</p>
      <div className="workbench">
        <div className="console">
          <div className="flex items-center gap-2 px-4 pt-4">
            <TerminalSquare size={18} /> sandbox /{" "}
            {incident ? "incident" : "task"}
          </div>
          <div
            ref={mount}
            className="terminal"
            onClick={() => field.current.focus()}
          />
          <form onSubmit={run}>
            <span>$</span>
            <input
              ref={field}
              aria-label="Shell command"
              placeholder="Enter a command or type help"
              maxLength={300}
              spellCheck={false}
              autoCorrect="off"
              autoCapitalize="none"
              autoComplete="off"
              onKeyDown={(e) => {
                if (["ArrowUp", "ArrowDown"].includes(e.key)) {
                  e.preventDefault();
                  cursor.current = Math.min(
                    lines.length,
                    Math.max(
                      0,
                      cursor.current + (e.key === "ArrowUp" ? -1 : 1),
                    ),
                  );
                  e.target.value = lines[cursor.current] || "";
                }
              }}
            />
            <button disabled={state.passed}>Run</button>
          </form>
        </div>
        <section className="panel goals">
          <h3>{incident ? "Response checklist" : "Task checklist"}</h3>
          {goals.map((g, i) => (
            <p className={flags[i] ? "complete" : ""} key={g + i}>
              {flags[i] ? "✓" : "○"} {g}
            </p>
          ))}
          {!state.passed && (
            <>
              <button
                className="ghost"
                disabled={reveal}
                onClick={() => {
                  show(true);
                  H(hints + 1);
                }}
              >
                {hints ? "Next hint" : "Get a hint"}
              </button>
              {reveal && (
                <p>
                  <code>{state.hints[next]}</code>
                </p>
              )}
            </>
          )}
          <button className="ghost" onClick={reset}>
            Restart
          </button>
          <p aria-live="polite">
            {state.passed
              ? "Completed"
              : flags.filter(Boolean).length +
                " / " +
                flags.length +
                " checks complete"}{" "}
            · {hints} hints
          </p>
        </section>
      </div>
      {state.passed && (
        <div className="panel resolution">
          <small>{incident ? "INCIDENT RESOLVED" : "TASK COMPLETE"}</small>
          <h2>{incident ? "Root cause and prevention" : "Review your work"}</h2>
          <p>{job.lesson || job.initial.files["runbook.txt"]}</p>
          <p>
            Explain the evidence, your decision and the verification result in
            60 seconds.
          </p>
          <Link to={back}>Choose another exercise →</Link>
        </div>
      )}
      <details>
        <summary>Command reference · select to fill the input</summary>
        <p>
          Commands are simulated. Some actions may fail. Run them in the sandbox
          only.
        </p>
        {options.map((c) => (
          <button
            key={c}
            className="ghost block text-left"
            onClick={() => {
              field.current.value = c;
              field.current.focus();
            }}
          >
            {c}
          </button>
        ))}
      </details>
      <details>
        <summary>Review session transcript</summary>
        {lines.map((c, i) => (
          <p key={i}>
            <code>{c}</code>
            <br />
            {state.output[i]}
          </p>
        ))}
      </details>
    </div>
  );
}
