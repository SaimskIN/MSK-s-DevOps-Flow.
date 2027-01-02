import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
export const MD = ({ children }) => (
  <article>
    <Markdown remarkPlugins={[gfm]}>{children}</Markdown>
  </article>
);
export async function api(path, body) {
  const r = await fetch(
    (import.meta.env.VITE_API_URL || "/api") + "/" + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  const data = await r.json().catch(() => ({ error: "Server unavailable" }));
  if (!r.ok) throw Error(data.error || "Try again");
  return data;
}
export function useData(path) {
  const [data, set] = useState();
  const reload = () =>
    api(path)
      .then(set)
      .catch((e) => alert(e.message));
  useEffect(() => {
    reload();
  }, [path]);
  return [data, reload, set];
}
export function Auth() {
  const [mode, M] = useState(
      location.pathname === "/reset" ? "reset" : "signup",
    ),
    [msg, S] = useState(""),
    [busy, B] = useState(false);
  const labels = {
    signup: "Create account",
    login: "Sign in",
    forgot: "Request reset link",
    reset: "Change password",
  };
  async function submit(e) {
    e.preventDefault();
    B(true);
    try {
      let data = Object.fromEntries(new FormData(e.target));
      if (mode === "reset") data.token = location.hash.slice(1);
      await api("auth/" + mode, data);
      if (mode === "forgot")
        S(
          "If registered, check your reset email. In development check the server console.",
        );
      else if (mode === "reset") {
        history.replaceState(null, "", "/");
        M("login");
        S("Password updated");
      } else location.replace("/");
    } catch (e) {
      S(e.message);
    } finally {
      B(false);
    }
  }
  return (
    <div className="welcome">
      <div>
        <b>◈　DevOps Path</b>
        <h1>
          From commit
          <br />
          to cloud.
        </h1>
        <p>
          40 days of hands-on labs, production incidents and interview practice.
        </p>
        <Link className="btn" to="/practice">
          Practise without signing in →
        </Link>
      </div>
      <form key={mode} onSubmit={submit} className="panel grid gap-4">
        <h2>{labels[mode]}</h2>
        {mode === "signup" && (
          <>
            <label>
              Name
              <input required name="name" />
            </label>
            <label>
              Target role
              <input
                name="target"
                required
                defaultValue="Cloud DevOps Engineer"
              />
            </label>
          </>
        )}
        {mode !== "reset" && (
          <label>
            Email
            <input required type="email" name="email" />
          </label>
        )}
        {mode !== "forgot" && (
          <label>
            Password
            <input
              minLength={10}
              placeholder="At least 10 characters"
              required
              type="password"
              name="password"
            />
          </label>
        )}
        <button disabled={busy}>{labels[mode]}</button>
        {msg}
        {Object.keys(labels)
          .filter((x) => x !== mode && x !== "reset")
          .map((x) => (
            <button
              className="ghost"
              type="button"
              key={x}
              onClick={() => {
                S("");
                M(x);
              }}
            >
              {labels[x]}
            </button>
          ))}
      </form>
    </div>
  );
}
export function Profile({ user }) {
  return (
    <section className="panel">
      <h2>{user.name}</h2>
      {user.email}
      <p>
        {user.target} · Started {new Date(user.start).toLocaleDateString()}
      </p>
      <button
        onClick={async () => {
          await api("auth/logout", {});
          location.replace("/");
        }}
      >
        Sign out
      </button>
    </section>
  );
}
