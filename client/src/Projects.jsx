import React, { useState } from "react";
import { api, useData } from "./ui";
export function Projects() {
  const [projects, reload] = useData("capstones"),
    [busy, B] = useState(false);
  return (
    <>
      <h1>Capstone projects</h1>
      <p>
        Build locally using disposable environments. Managed clusters and
        related cloud resources can incur charges. Keep live provisioning
        disabled.
      </p>
      {projects?.map((p) => (
        <section className="panel mb-5" key={p.id}>
          <small>
            PROJECT 0{p.id} · {p.done.length}/{p.steps.length} COMPLETE
          </small>
          <h2>{p.title}</h2>
          {p.steps.map((text, i) => (
            <label className="flex items-start gap-3 py-4 border-t" key={i}>
              <input
                className="mt-2"
                type="checkbox"
                checked={p.done.includes(i)}
                disabled={busy}
                onChange={async (e) => {
                  B(true);
                  try {
                    await api("capstones/check", {
                      projectId: p.id,
                      done: e.target.checked
                        ? [...p.done, i]
                        : p.done.filter((n) => n !== i),
                    });
                    await reload();
                  } finally {
                    B(false);
                  }
                }}
              />
              <span>
                {i + 1}. {text}
              </span>
            </label>
          ))}
        </section>
      ))}
    </>
  );
}
