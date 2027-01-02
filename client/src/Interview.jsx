import React, { useState, useEffect, useRef } from "react";
import { api, useData } from "./ui";
function Timer({ session, update }) {
  const [left, T] = useState(session.seconds),
    box = useRef(),
    busy = useRef(false);
  async function send() {
    if (busy.current) return;
    busy.current = true;
    try {
      update(
        await api("interviews/answer", {
          sessionId: session.id,
          questionId: session.question.id,
          response: box.current.value,
        }),
      );
    } catch (e) {
      alert(e.message);
      busy.current = false;
    }
  }
  useEffect(() => {
    const end = Date.now() + session.seconds * 1000;
    const timer = setInterval(() => {
      const n = Math.ceil((end - Date.now()) / 1000);
      T(Math.max(0, n));
      if (n <= 0) {
        clearInterval(timer);
        send();
      }
    }, 250);
    return () => clearInterval(timer);
  }, []);
  const q = session.question;
  return (
    <section className="panel">
      <small>
        {q.tool.name} · {q.level} · {session.position + 1}/{session.total} ·{" "}
        {left}s
      </small>
      <h2>{q.prompt}</h2>
      <textarea
        ref={box}
        rows={7}
        maxLength={6000}
        placeholder="Explain your approach…"
      />
      <button onClick={send}>Submit answer</button>
    </section>
  );
}
function Report({ data }) {
  return (
    <section className="panel">
      <h2>
        {data.scope} · {data.score}/10
      </h2>
      {data.scores.map((s) => (
        <p key={s.tool}>
          {s.tool} · {s.score} {s.score < 7 ? " · Needs practice" : ""}
        </p>
      ))}
      {data.answers.map((a, i) => (
        <details key={i} open={a.score < 7}>
          <summary>
            {a.score}/10 · {a.prompt}
          </summary>
          <p>Your answer · {a.response || "Skipped"}</p>
          <p>Missing · {a.missing.join(", ") || "None"}</p>
          <p>Model · {a.answer}</p>
        </details>
      ))}
    </section>
  );
}
export function Interview() {
  const [tools] = useData("tools"),
    [bank] = useData("interviews/bank"),
    [history, reload] = useData("interviews"),
    [session, S] = useState(),
    [tool, F] = useState("1"),
    [level, L] = useState(""),
    [type, Y] = useState("");
  if (session)
    return (
      <>
        <button
          className="ghost"
          onClick={() => {
            S(null);
            reload();
          }}
        >
          ← Interview hub
        </button>
        {session.finished ? (
          <Report data={session} />
        ) : (
          <Timer key={session.question.id} session={session} update={S} />
        )}
      </>
    );
  return (
    <>
      <h1>Interview practice</h1>
      <section className="panel">
        <h2>Timed mock</h2>
        <p>
          120 seconds per question. The clock continues while away. Scores
          reflect phrases and synonyms, so review the model answer too.
        </p>
        <select value={tool} onChange={(e) => F(e.target.value)}>
          {tools?.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
          <option value="">Full mock · after graduation</option>
        </select>
        <button
          onClick={async () => {
            try {
              S(await api("interviews/start", { toolId: +tool || null }));
            } catch (e) {
              alert(e.message);
            }
          }}
        >
          Start mock
        </button>
      </section>
      <h2>Attempt history</h2>
      {history?.map((s) => (
        <button
          key={s.id}
          className="row"
          onClick={async () =>
            S((await api("interviews")).find((x) => x.id === s.id))
          }
        >
          {s.scope} · {new Date(s.started).toLocaleString()} ·{" "}
          {s.finished ? s.score + "/10 ↗" : "Resume"}
        </button>
      ))}
      <h2>Question bank</h2>
      <div className="flex gap-3">
        {[
          ["All levels", "level", L],
          ["All types", "type", Y],
        ].map(([title, key, set]) => (
          <select key={key} onChange={(e) => set(e.target.value)}>
            <option value="">{title}</option>
            {[...new Set(bank?.map((q) => q[key]))].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        ))}
      </div>
      {bank
        ?.filter(
          (q) =>
            (!tool || q.toolId === +tool) &&
            (!level || q.level === level) &&
            (!type || q.type === type),
        )
        .map((q) => (
          <details key={q.id}>
            <summary>
              {q.level} · {q.type} · {q.prompt}
            </summary>
            <p>{q.answer}</p>
            {q.keyPoints.map((k) => (
              <label className="block" key={k}>
                <input type="checkbox" /> {k}
              </label>
            ))}
            <p>Common mistake · {q.mistakes}</p>
          </details>
        ))}
    </>
  );
}
