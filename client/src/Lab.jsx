import React, { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import "@xterm/xterm/css/xterm.css";
import { replay } from "../../server/shell";
import { api, MD } from "./ui";
export function Lab() {
  const { id } = useParams(),
    [lab, L] = useState(),
    [msg, M] = useState(""),
    [index, I] = useState(0),
    [hint, H] = useState(false),
    [attempts, A] = useState(0),
    mount = useRef(),
    commands = useRef([]),
    submit = useRef();
  useEffect(() => {
    api("labs", { dayId: +id })
      .then((x) => {
        L(x);
        A(x.attempts);
      })
      .catch((e) => M(e.message));
  }, [id]);
  useEffect(() => {
    if (!lab) return;
    let line = "";
    const term = new Terminal({
        convertEol: true,
        fontSize: 14,
        cursorBlink: true,
        theme: { background: "#101b30", foreground: "#dbeafe" },
      }),
      fit = new FitAddon();
    term.loadAddon(fit);
    term.open(mount.current);
    const obs = new ResizeObserver(() => fit.fit());
    obs.observe(mount.current);
    term.write("DevOps Path sandbox · type help for commands\r\n$ ");
    submit.current = (c, echo = false) => {
      if (echo) term.write(c);
      if (commands.current.length >= 150) {
        M("Command limit reached. Restart the lab.");
        return;
      }
      commands.current.push(c);
      const r = replay(lab, commands.current);
      term.write("\r\n" + r.lines.at(-1) + "\r\n$ ");
      I(r.index);
      H(false);
      line = "";
    };
    term.onData((data) => {
      for (const ch of data) {
        if (ch === "\r" || ch === "\n") submit.current(line);
        else if (ch === "\x7f" && line) {
          line = line.slice(0, -1);
          term.write("\b \b");
        } else if (ch >= " " && line.length < 300) {
          term.write(ch);
          line += ch;
        }
      }
    });
    return () => {
      obs.disconnect();
      term.dispose();
    };
  }, [lab]);
  if (!lab)
    return (
      <p>
        {msg || "Loading lab…"} <Link to="/roadmap">Roadmap</Link>
      </p>
    );
  const next = lab.steps[index];
  return (
    <>
      <Link to={"/day/" + id}>← Day {id}</Link>
      <h1>Practice lab</h1>
      <p>{lab.scenario}</p>
      <MD>{lab.guide}</MD>
      <section className="panel">
        {lab.steps.map((s, i) => (
          <p key={i} className={i === index ? "activeTask" : ""}>
            {i < index ? "✓" : i + 1 + "."} {s.task}
          </p>
        ))}
        {next && (
          <button className="ghost" onClick={() => H(true)}>
            Reveal next hint
          </button>
        )}
        {hint && next && <code>{next.command}</code>}
      </section>
      <div className="terminal" ref={mount} />
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit.current(e.target.cmd.value, true);
          e.target.reset();
        }}
      >
        <input
          name="cmd"
          placeholder="Mobile command input"
          autoCapitalize="none"
          autoCorrect="off"
          required
          maxLength={300}
        />
        <button>Run</button>
      </form>
      <div className="flex gap-3 items-center flex-wrap my-4">
        <button
          onClick={async () => {
            const r = await api("labs/check", {
              labId: lab.id,
              commands: commands.current,
            });
            A((a) => a + 1);
            M(r.passed ? "Passed" : "Finish the remaining tasks");
          }}
        >
          Check state
        </button>
        <button className="ghost" onClick={() => location.reload()}>
          Restart
        </button>
        Attempts · {attempts} {msg} <Link to={"/quiz/" + id}>Quiz →</Link>
      </div>
    </>
  );
}
