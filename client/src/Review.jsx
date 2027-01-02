import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { api, useData } from "./ui";
export function Quiz() {
  const { id } = useParams(),
    [items, S] = useState([]),
    [result, R] = useState(),
    [err, E] = useState("");
  useEffect(() => {
    api("quizzes", { dayId: +id })
      .then(S)
      .catch((e) => E(e.message));
  }, [id]);
  return (
    <>
      <Link to={"/day/" + id}>← Day {id}</Link>
      <h1>Knowledge check</h1>
      {err}
      {!!items.length && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            R(
              await api("quizzes", {
                dayId: +id,
                answers: Array.from(new FormData(e.target).values(), Number),
              }),
            );
          }}
        >
          {items.map(({ prompt, choices }, i) => (
            <fieldset className="panel mb-4" key={i} disabled={!!result}>
              <h3>{prompt}</h3>
              {choices.map((c, j) => (
                <label className="block my-3" key={j}>
                  <input type="radio" name={"q" + i} value={j} required /> {c}
                </label>
              ))}
              {result && (
                <p>
                  Answer · {choices[result.items[i].correct]}
                  <br />
                  {result.items[i].explanation}
                </p>
              )}
            </fieldset>
          ))}
          {result ? (
            <>
              <h2>
                {result.score}% · {result.passed ? "Passed" : "Try again"}
              </h2>
              {result.passed ? (
                <Link to={"/day/" + id}>Return to checkpoint →</Link>
              ) : (
                <button type="button" onClick={() => location.reload()}>
                  Retry
                </button>
              )}
            </>
          ) : (
            <button>Submit · 70% to pass</button>
          )}
        </form>
      )}
    </>
  );
}
export function Cards() {
  const [cards, reload] = useData("flashcards"),
    [show, S] = useState(false),
    [msg, M] = useState("");
  const card = cards?.[0];
  return (
    <>
      <h1>Flashcards</h1>
      <p>{msg}</p>
      {card ? (
        <section className="panel">
          <small>{cards.length} DUE</small>
          <h2>{card.front}</h2>
          {show ? (
            <>
              <p>{card.back}</p>
              <div className="flex gap-2 flex-wrap">
                {["Again", "Hard", "Good", "Easy"].map((grade) => (
                  <button
                    key={grade}
                    onClick={async () => {
                      S(false);
                      let x = await api("flashcards/review", {
                        cardId: card.id,
                        grade,
                      });
                      M("Scheduled for " + new Date(x.due).toLocaleString());
                      reload();
                    }}
                  >
                    {grade}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <button onClick={() => S(true)}>Show answer</button>
          )}
        </section>
      ) : (
        <button onClick={reload}>Check for due cards</button>
      )}
    </>
  );
}
