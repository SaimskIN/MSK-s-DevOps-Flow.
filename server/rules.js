export function unlocked(day, completed) {
  return (
    Number.isInteger(day) &&
    day > 0 &&
    (day === 1 || completed.includes(day - 1))
  );
}
const normalize = (text) =>
  " " +
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim() +
  " ";
export function scoreAnswer(text, keys) {
  const response = normalize(text);
  const missing = keys.filter(
    (key) =>
      !key
        .split("|")
        .some((word) => word.trim() && response.includes(normalize(word))),
  );
  return {
    score: keys.length
      ? Math.round((10 * (keys.length - missing.length)) / keys.length)
      : 0,
    missing,
  };
}
