import React from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Lock, CheckCircle2, ArrowUpRight } from "lucide-react";
import { api, useData, MD } from "./ui";
export function Roadmap() {
  const [days] = useData("days"),
    { id } = useParams(),
    go = useNavigate();
  if (!days) return null;
  if (id) {
    const d = days.find((x) => x.id === +id);
    if (!d?.reading)
      return <Link to="/roadmap">Locked · Return to roadmap</Link>;
    return (
      <>
        <Link to="/roadmap">← Roadmap</Link>
        <h1>
          Day {id} · {d.title}
        </h1>
        <div className="panel">
          <h3>Objectives</h3>
          {d.objectives.map((o) => (
            <p key={o}>◎ {o}</p>
          ))}
          <MD>{d.reading}</MD>
          <div className="flex flex-wrap gap-3">
            <Link className="btn" to={"/lab/" + id}>
              Open lab
            </Link>
            <Link className="btn" to={"/quiz/" + id}>
              Take quiz
            </Link>
            <Link className="btn" to={"/tools/" + d.toolId}>
              Tool guide
            </Link>
            <button
              onClick={async () => {
                try {
                  await api("days/checkpoint", { dayId: d.id });
                  go("/roadmap");
                } catch (e) {
                  alert(e.message);
                }
              }}
            >
              {d.done ? "Completed" : "Complete checkpoint"}
            </button>
          </div>
        </div>
      </>
    );
  }
  return (
    <>
      <h1>40-day roadmap</h1>
      {days.map((d, i) => (
        <React.Fragment key={i}>
          {days[i - 1]?.phase !== d.phase && <h2>{d.phase}</h2>}
          <Link
            className={"row " + (!d.reading ? "locked" : "")}
            to={d.reading ? "/day/" + d.id : "/roadmap"}
          >
            <small>Day {d.id}</small>
            <strong>{d.title}</strong>
            {d.done ? (
              <CheckCircle2 />
            ) : d.reading ? (
              <ArrowUpRight />
            ) : (
              <Lock />
            )}
          </Link>
        </React.Fragment>
      ))}
    </>
  );
}
