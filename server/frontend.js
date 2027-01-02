import express from "express";
import { fileURLToPath } from "node:url";
import path from "node:path";

export function mountFrontend(app) {
  const dist = fileURLToPath(new URL("../client/dist/", import.meta.url));
  const files = express.static(dist, { index: false });
  app.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    if (/^\/api(?:\/|$)/i.test(req.path)) return next();
    files(req, res, (err) => {
      if (err) return next(err);
      if (path.extname(req.path) || !req.accepts("html")) return next();
      res.set("Cache-Control", "no-cache");
      res.sendFile(path.join(dist, "index.html"));
    });
  });
}
