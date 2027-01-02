import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MD, useData } from "./ui";
export function Tools({ mode = "tools" }) {
  const [tools] = useData("tools"),
    [q, Q] = useState(""),
    { id } = useParams();
  const t = tools?.find((t) => t.id === +id);
  if (t)
    return (
      <>
        <Link to="/tools">← All tools</Link>
        <h1>{t.name}</h1>
        <section className="panel">
          <Link className="btn" to={"/practice?tool=" + t.id}>
            Practise {t.name} independently →
          </Link>
          <MD>{t.body}</MD>
          <div className="flex flex-wrap gap-2">
            {t.labs.map((n) => (
              <Link className="btn" key={n} to={"/lab/" + n}>
                Day {n} lab
              </Link>
            ))}
          </div>
        </section>
      </>
    );
  const matches = (s) => s.toLowerCase().includes(q.toLowerCase());
  return (
    <>
      <h1>
        {
          {
            tools: "Tool library",
            commands: "Cheat sheets",
            terms: "Glossary",
          }[mode]
        }
      </h1>
      <input
        placeholder="Search tools, commands or concepts"
        value={q}
        onChange={(e) => Q(e.target.value)}
      />
      <div className="tiles">
        {tools?.map((t) => {
          const entries = t[mode]?.filter((x) =>
            matches(t.name + " " + x.join(" ")),
          );
          if (entries ? !entries.length : !matches(t.name + t.body))
            return null;
          return (
            <Link key={t.id} className="panel" to={"/tools/" + t.id}>
              <small>GUIDE {String(t.id).padStart(2, "0")} ↗</small>
              <h2>{t.name}</h2>
              {entries
                ? entries.map(([a, b]) => (
                    <p key={a}>
                      <code>{a}</code>
                      <br />
                      {b}
                    </p>
                  ))
                : t.body.split("\n")[1]}
            </Link>
          );
        })}
      </div>
    </>
  );
}
