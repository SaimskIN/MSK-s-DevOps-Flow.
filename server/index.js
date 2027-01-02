import "./capstones.js";
import "./progress.js";
import "./interviews.js";
import "./review.js";
import "./labs.js";
import "./tools.js";
import "./course.js";
import { app, z } from "./api.js";
app.use((err, req, res, next) => {
  const invalid = err instanceof z.ZodError;
  res
    .status(invalid ? 400 : err.code === "P2002" ? 409 : err.status || 500)
    .json({
      error: invalid
        ? "Check your input. Passwords require 10–72 bytes and at least 10 characters."
        : err.public
          ? err.message
          : err.code === "P2002"
            ? "Already registered or submitted"
            : "Request failed",
    });
});
app.listen(process.env.PORT || 4000, "0.0.0.0");
