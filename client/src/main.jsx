import { Projects } from "./Projects";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Link,
  useLocation,
} from "react-router-dom";
import {
  LayoutDashboard,
  Map,
  Blocks,
  Layers,
  MessagesSquare,
  BookOpen,
  TerminalSquare,
  FolderGit2,
  ArrowRight,
  Flame,
  Menu,
  ChevronRight,
  CheckCircle,
  Target,
  Command,
} from "lucide-react";
import { api, useData, Auth, Profile } from "./ui";
import { Roadmap } from "./Course";
import { Tools } from "./Tools";
const Lab = React.lazy(() => import("./Lab").then((m) => ({ default: m.Lab })));
import { Quiz, Cards } from "./Review";
import { Interview } from "./Interview";
import "./style.css";
const Practice = React.lazy(() => import("./Practice"));
const nav = [
  ["", "Overview", LayoutDashboard],
  ["roadmap", "Roadmap", Map],
  ["tools", "Tool library", Blocks],
  ["practice", "Practice lab", TerminalSquare],
  ["flashcards", "Flashcards", Layers],
  ["interviews", "Interviews", MessagesSquare],
  ["capstones", "Capstones", FolderGit2],
  ["commands", "Cheat sheets", TerminalSquare],
  ["terms", "Glossary", BookOpen],
];
function Stack() {
  return (
    <svg className="stack" viewBox="0 0 300 230" aria-hidden="true">
      <defs>
        <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="white" opacity=".25" />
        </pattern>
      </defs>
      <rect width="300" height="230" fill="url(#dots)" />
      <g stroke="#b5b8ff" fill="none" strokeDasharray="5 5">
        <path d="M12 135 L148 211 285 132M12 98L148 22 285 98" />
      </g>
      {[2, 1, 0].map((i) => (
        <g key={i} transform={"translate(0 " + i * 39 + ")"}>
          <path
            d="M57 71L150 22 243 71V86L150 135 57 86Z"
            stroke="#cbcaff"
            fill="#3c35aa"
          />
          <path
            d="M57 71L150 22 243 71 150 120Z"
            fill={["#ecebff", "#aaa6ff", "#827df8"][i]}
            stroke="white"
          />
          <circle cx="76" cy="88" r="3" fill="#73ffca" />
          <circle cx="87" cy="94" r="3" fill="#73ffca" />
        </g>
      ))}
      <path
        d="M125 61l16 10-16 10m21 0h24"
        stroke="#5145d6"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}
function Dashboard({ user }) {
  const [p] = useData("progress");
  if (!p) return <p>Loading progress…</p>;
  const n = p.next;
  return (
    <>
      <div className="flex items-center justify-between flex-wrap">
        <h1>Welcome, {user.name.split(" ")[0]}</h1>
        <span className="streak">
          <Flame size={17} />
          {p.streak} day streak
        </span>
      </div>
      <div className="hero">
        <div>
          <small>
            {n
              ? "DAY " +
                String(n.id).padStart(2, "0") +
                "　/　" +
                n.phase.toUpperCase()
              : "ROADMAP COMPLETE"}
          </small>
          <h2>{n?.title || "Take the next challenge"}</h2>
          <Link className="btn" to={"/" + p.path}>
            {n?.action || "Continue practice"} <ArrowRight size={17} />
          </Link>
        </div>
        <Stack />
      </div>
      <Link to="/practice" className="row my-4">
        <TerminalSquare />
        <strong>Practise independently · 19 incidents and 40 tasks</strong>
        <ArrowRight />
      </Link>
      <div className="stats">
        {[
          [
            Map,
            "Course progress",
            p.done + " / " + p.total,
            (p.done / p.total) * 100,
          ],
          [
            CheckCircle,
            "Labs passed",
            p.lab + " / " + p.total,
            (p.lab / p.total) * 100,
          ],
          [Target, "Readiness", p.score + "%", p.score],
        ].map(([Icon, title, value, width]) => (
          <div key={title} className="panel">
            <Icon />
            <p>{title}</p>
            <b>{value}</b>
            <div className="track">
              <div style={{ width: width + "%" }} />
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <h2>Tool readiness</h2>
        <Link to="/tools">All guides →</Link>
      </div>
      <div className="panel bars">
        {p.bars.map((b) => (
          <Link to={"/tools/" + b.id} key={b.id}>
            <span>{b.name}</span>
            <strong>{b.value}%</strong>
            <div className="track">
              <div style={{ width: b.value + "%" }} />
            </div>
          </Link>
        ))}
      </div>
      <details>
        <summary>How readiness is calculated</summary>
        <p>
          35% labs · 25% quizzes ({p.quiz}/{p.total}) · 25% latest completed
          interview per tool ({p.mock}% average, unattempted tools count as
          zero) · 15% project steps ({p.complete}/{p.steps}). Tool bars use 35%
          labs, 30% quizzes and 35% interviews. Streaks count consecutive
          checkpoint dates in India.
        </p>
      </details>
    </>
  );
}
function App() {
  const [user, U] = useState(),
    [open, O] = useState(false),
    { pathname } = useLocation();
  useEffect(() => {
    api("auth/me")
      .then(U)
      .catch(() => U(null));
  }, []);
  useEffect(() => {
    O(false);
    window.scrollTo(0, 0);
  }, [pathname]);
  if (pathname === "/practice" || pathname.startsWith("/practice/"))
    return (
      <div className="practicePage">
        <div className="practiceNav">
          <Link className="brand" to="/">
            <Command /> DevOps Path
          </Link>
          <Link to="/">{user ? "Dashboard" : "Sign in"} →</Link>
        </div>
        <React.Suspense fallback={<p>Opening practice lab…</p>}>
          <Routes key={pathname}>
            <Route path="/practice/:slug?" element={<Practice />} />
          </Routes>
        </React.Suspense>
      </div>
    );
  if (user === undefined)
    return <div className="p-8">Opening DevOps Path…</div>;
  if (!user || pathname === "/reset") return <Auth />;
  return (
    <>
      <header>
        <button onClick={() => O(!open)}>
          <Menu />
        </button>
        DevOps Path
      </header>
      <aside className={open ? "open" : ""}>
        <div className="brand">
          <Command />
          DevOps Path
        </div>
        {nav.map(([slug, label, Icon], i) => (
          <React.Fragment key={slug}>
            {[0, 3, 7].includes(i) && (
              <small>{{ 0: "LEARN", 3: "PRACTICE", 7: "REFERENCE" }[i]}</small>
            )}
            <NavLink to={"/" + slug}>
              <Icon size={19} />
              {label}
            </NavLink>
          </React.Fragment>
        ))}
        <Link className="profile" to="/profile">
          <b>{user.name[0].toUpperCase()}</b>
          <span>{user.name}</span>
          <ChevronRight size={16} />
        </Link>
      </aside>
      <main>
        <Routes key={pathname}>
          <Route path="/capstones" element={<Projects />} />
          <Route path="/" element={<Dashboard user={user} />} />
          <Route path="/profile" element={<Profile user={user} />} />
          <Route path="/roadmap" element={<Roadmap />} />
          <Route path="/day/:id" element={<Roadmap />} />
          <Route
            path="/lab/:id"
            element={
              <React.Suspense fallback={<p>Loading terminal…</p>}>
                <Lab />
              </React.Suspense>
            }
          />
          <Route path="/quiz/:id" element={<Quiz />} />
          <Route path="/flashcards" element={<Cards />} />
          <Route path="/interviews" element={<Interview />} />
          {["tools", "commands", "terms", "tools/:id"].map((x) => (
            <Route key={x} path={"/" + x} element={<Tools mode={x} />} />
          ))}
          <Route path="*" element={<Link to="/">Back to overview</Link>} />
        </Routes>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
