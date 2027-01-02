import express from "express";
import { mountFrontend } from "./frontend.js";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { randomBytes, createHash } from "node:crypto";
import { db } from "./db.js";
const app = express(),
  { JWT_SECRET, NODE_ENV, RENDER_EXTERNAL_URL } = process.env,
  APP_URL = process.env.APP_URL || RENDER_EXTERNAL_URL,
  prod = NODE_ENV === "production";
if (!APP_URL || JWT_SECRET?.length < 32 || !JWT_SECRET)
  throw Error("Set APP_URL and a random JWT_SECRET (32+ characters)");
if (
  prod &&
  (!APP_URL.startsWith("https://") ||
    (process.env.RESET_WEBHOOK &&
      !process.env.RESET_WEBHOOK.startsWith("https://")))
)
  throw Error("HTTPS required");
const origins = new Set([APP_URL]);
if (prod && RENDER_EXTERNAL_URL?.startsWith("https://")) origins.add(RENDER_EXTERNAL_URL);
app.set("trust proxy", 1);
if (prod) mountFrontend(app);
app.use(express.json({ limit: "64kb" }), cookieParser(), (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (
    req.method !== "GET" &&
    (!origins.has(req.headers.origin) || !req.is("application/json"))
  )
    return res.sendStatus(403);
  next();
});
const id = z.number().int().positive().max(2147483647),
  str = z.string().trim().min(1).max(100);
function fail(message, status = 400) {
  throw Object.assign(Error(message), { status, public: true });
}
const route = (path, schema, fn) =>
  app[schema ? "post" : "get"]("/api/" + path, async (req, res) => {
    const input = z
      .object(schema || {})
      .strict()
      .parse(schema ? req.body : req.query);
    res.json((await fn(input, req.uid, req, res)) ?? { ok: true });
  });
const cookie = { httpOnly: true, secure: prod, sameSite: "lax", path: "/" };
const safe = ({ id, name, email, target, start }) => ({
  id,
  name,
  email,
  target,
  start,
});
function issue(user, res) {
  res.cookie(
    "access",
    jwt.sign({ id: user.id, v: user.version }, JWT_SECRET, { expiresIn: "8h" }),
    { ...cookie, maxAge: 28800000 },
  );
  return safe(user);
}
const email = z.string().trim().email().max(254).toLowerCase(),
  password = z
    .string()
    .min(10)
    .refine((p) => Buffer.byteLength(p) <= 72),
  digest = (t) => createHash("sha256").update(t).digest("hex");
app.use(
  [
    "/api/auth/login",
    "/api/auth/signup",
    "/api/auth/forgot",
    "/api/auth/reset",
  ],
  rateLimit({
    windowMs: 900000,
    limit: 15,
    message: { error: "Try again in 15 minutes" },
  }),
);
route("health", null, () => ({ ok: true }));
route(
  "auth/signup",
  { email, password, name: str, target: str },
  async ({ password, ...data }, _, req, res) =>
    issue(
      await db.user.create({
        data: { ...data, passwordHash: await bcrypt.hash(password, 12) },
      }),
      res,
    ),
);
route(
  "auth/login",
  { email, password },
  async ({ email, password }, _, req, res) => {
    const u = await db.user.findUnique({ where: { email } });
    if (!u || !(await bcrypt.compare(password, u.passwordHash)))
      fail("Invalid credentials", 401);
    return issue(u, res);
  },
);
route("auth/forgot", { email }, async ({ email }) => {
  if (prod && !process.env.RESET_WEBHOOK)
    fail(
      "Reset email delivery is not configured. Contact the site administrator.",
      503,
    );
  const u = await db.user.findUnique({ where: { email } });
  if (u) {
    const token = randomBytes(32).toString("hex");
    await db.passwordResetToken.create({
      data: {
        digest: digest(token),
        userId: u.id,
        expires: new Date(Date.now() + 1800000),
      },
    });
    const link = APP_URL + "/reset#" + token;
    if (!prod) console.log("Reset email for", email, link);
    else if (process.env.RESET_WEBHOOK)
      await fetch(process.env.RESET_WEBHOOK, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, link }),
      }).catch(() => console.error("Delivery failed"));
  }
});
route(
  "auth/reset",
  { token: z.string().regex(/^[0-9a-f]{64}$/), password },
  async ({ token, password }) => {
    const passwordHash = await bcrypt.hash(password, 12);
    await db.$transaction(async (tx) => {
      const r = await tx.passwordResetToken.findUnique({
        where: { digest: digest(token) },
      });
      if (!r || r.expires <= new Date()) fail("Expired or invalid link");
      await tx.passwordResetToken.delete({ where: { id: r.id } });
      await tx.passwordResetToken.deleteMany({ where: { userId: r.userId } });
      await tx.user.update({
        where: { id: r.userId },
        data: { passwordHash, version: { increment: 1 } },
      });
    });
  },
);
route("auth/logout", {}, async (a, b, c, res) => {
  res.clearCookie("access", cookie);
});
app.use(async (req, res, next) => {
  let claims;
  try {
    claims = jwt.verify(req.cookies.access, JWT_SECRET);
  } catch {
    fail("Sign in to continue", 401);
  }
  const user = await db.user.findUnique({ where: { id: claims.id } });
  if (!user || user.version !== claims.v) fail("Session expired", 401);
  req.uid = user.id;
  req.profile = safe(user);
  next();
});
route("auth/me", null, (_, u, req) => req.profile);
export { app, route, fail, id, z, db };
