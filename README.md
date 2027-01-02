# DevOps Path

A 40-day interview practice application for an IT professional moving into cloud engineering. All coursework runs without cloud credentials. There is no AI provider, payment integration, shell process or cloud provisioning behind the exercises. The score is a study indicator, not certification of employment experience.

## Start locally on macOS or Linux

Use Node 22.22+ or Node 24 with npm. From the extracted project root run the following in Terminal.

```sh
npm ci
cp client/.env.example client/.env
cp server/.env.example server/.env
node -e 'const fs=require("node:fs"),p="server/.env";fs.writeFileSync(p,fs.readFileSync(p,"utf8").replace("JWT_SECRET=","JWT_SECRET="+require("node:crypto").randomBytes(48).toString("hex")))'
npm run db
npm run seed
npm run dev
```

Open [localhost:5173](http://localhost:5173) and create your own account. Keep the terminal open. Stop both servers with Ctrl+C. Use only `npm run dev` on subsequent starts. Run the copy commands once so you keep your existing secret. The API listens on port 4000. If 5173 is busy, free that port or change APP_URL to the exact origin printed by Vite and restart. Use localhost consistently.

Select Study & practice → Open lab. Type `help` or reveal a hint. Run the commands in order and choose Check state. Take the quiz, return to the day and complete its checkpoint. The next day unlocks immediately. Choose your name in the sidebar to see the profile and sign out.

## Repository map

| Path | Purpose |
|---|---|
| prisma/schema.prisma | Authoritative relational schema with SQLite as the default |
| prisma/setup.js | Selects provider, generates Prisma Client and synchronizes tables |
| prisma/seed.js | Loads Markdown and JSON with stable IDs and upserts content |
| content/days and content/tools | Markdown read by React Markdown with GFM tables |
| content/*.json | Course metadata, questions, labs, cards, quizzes and projects |
| server/api.js and server/index.js | Express, validation, authentication and error handling |
| server/course.js, tools.js, labs.js, review.js, interviews.js, progress.js, capstones.js | Feature routes under /api |
| server/shell.js and server/rules.js | Deterministic lab replay, scoring and unlock logic |
| client/src | React Router views, Tailwind styles and xterm.js |
| tests | Unit tests and isolated API smoke test |

The single root package and lockfile cover client and server. Do not run separate installs in subfolders.

## Environment

| File or host | Variable | Value |
|---|---|---|
| client/.env or Netlify | VITE_API_URL | /api for the same-origin proxy. Never place secrets in VITE variables. |
| server/.env or Render | DATABASE_URL | file:./dev.db for SQLite under prisma/, or a PostgreSQL connection string |
| server | APP_URL | http://localhost:5173 locally or the exact HTTPS Netlify origin without trailing slash |
| server | JWT_SECRET | Random secret of at least 32 characters. Render Blueprint generates it automatically. |
| server | NODE_ENV | development locally, production on Render |
| server | PORT | 4000 locally. Render supplies its port automatically. |
| server | RESET_WEBHOOK | Optional trusted HTTPS email delivery endpoint for production |

The development reset flow prints a link in the API console. Open it within 30 minutes. The database holds the token digest. A reset invalidates other reset links and existing sessions. Production does not log links. To enable production recovery, set RESET_WEBHOOK to a private HTTPS endpoint you control that accepts POST JSON with email and link and mails that link to the supplied address. Keep the URL secret and disable request-body logging there. No delivery account is bundled. Without it, production reset requests return 503. Authentication uses bcrypt and eight-hour httpOnly, SameSite=Lax cookies with Secure in production. Write requests require a matching Origin and JSON. Rate limits are in memory and reset on restart.

For local PostgreSQL use a fresh database, set DATABASE_URL to a postgresql:// URL, then run the database and seed commands again. Setup writes prisma/postgres.prisma from the canonical schema, changing only the provider. Regenerate on every provider switch. There is no automatic data transfer between databases. Use a dedicated empty database for initial deployment. The supplied db push is for this learning app. Back up existing data and review schema changes before redeploying. Never force a destructive push.

## Tests

```sh
npm test
npm run smoke
npm run build
```

Unit tests exercise unlock boundaries, model answers, synonym scoring and incomplete versus complete command sequences. Run smoke after generating the **SQLite** client locally. It starts a temporary server on 43891, seeds a separate temporary database, checks signup, login, reset, access controls, all 40 checkpoints, reviews, tool and full mocks, project progress and logout, then removes the temporary database. The build emits client/dist. Run npm audit to check the lockfile when upgrading packages.

## Free deployment

Use the free plans at [Neon](https://neon.com/pricing), [Render](https://render.com/docs/free) and [Netlify](https://www.netlify.com/pricing/). Check plan eligibility and quotas before accepting any provider changes. Skip paid add-ons and upgrades. The app uses no paid API. A sleeping API or database may delay the first request.

1. Select the devops-path branch of this repository for both hosting services. The main branch contains the earlier static simulator.
2. In Neon choose New Project on Free. Pick a region close to the Render region. Open Connect, select your database and role, turn pooling off and copy the direct PostgreSQL URL with TLS options. Store it as a server secret. Do not paste it in Git.
3. In Netlify choose Add new project → Import an existing project → GitHub. Select the repository and devops-path branch. Leave the base directory empty. The supplied netlify.toml uses npm run build and client/dist. Deploy on Free and record the assigned HTTPS origin. The API proxy will work after step 5.
4. In Render choose New → Blueprint, connect the same repository, select the devops-path branch and select render.yaml. Confirm the web service is Free. Set APP_URL to the exact Netlify origin from step 3. Set DATABASE_URL to the Neon direct URL. Apply the blueprint. The build runs npm ci, npm run db and npm run seed. Start command is npm start. Wait for /api/health to return {"ok":true} at the Render origin. An optional RESET_WEBHOOK can be configured in Environment.
5. In netlify.toml replace https://REPLACE-WITH-YOUR-SERVICE.onrender.com with the assigned Render origin. Preserve /api/:splat and the redirect order. Commit and push the edit. Wait for Netlify to rebuild. See [Netlify proxy rewrites](https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/).
6. Check https://YOUR-SITE.netlify.app/api/health, then sign up on the Netlify site. Reload the profile, complete the first checkpoint, refresh /roadmap and confirm persistence. Sign out. If a cold start times out, open the Render health endpoint first and retry. If POST returns 403 verify the exact APP_URL, including https and no trailing slash. If a deep link fails, confirm Netlify deployed from the repository root with the SPA fallback. A changed Netlify domain also requires updating APP_URL.

All browser calls use /api to keep cookies first-party. Never expose the database to the client. On free hosting, monitor quotas and keep the learner group small. Production delivery and public hosting require your own provider accounts.

## Learning and scoring rules

- The nine phases contain 40 lessons, 40 labs, 40 three-item quizzes, 19 tool pages, 169 flashcards, 76 questions and three seven-step capstones.
- Each lab uses simulated JSON state. Commands are exact, ordered strings. The server independently replays the submitted history on Check state. Use status to inspect the state, ls for files and cat runbook.txt for guidance. Client-side solutions are visible by design. This is self-study, not a proctored exam.
- Quizzes pass at 70% or above, which requires all three correct for a three-item quiz. Checkpoints require a passed quiz and lab. Streaks count consecutive checkpoint dates in India, including yesterday if today is still pending.
- Again schedules ten minutes. Hard, Good and Easy use approximately 1.2, 2 and 4 times the prior day interval, capped at 365 days.
- A tool mock uses its question bank. Full mock unlocks after every checkpoint and samples one question per tool. Each question has 120 seconds, with a three-second delivery allowance. Leaving a session does not pause the server clock. Resume from history. Equal-weight concept matches are rounded to 0–10. Scores under 7 are flagged. Phrase matching cannot distinguish every paraphrase, negation or unsupported claim. Compare your answer with the model.
- Overall readiness weights passed labs 35%, quizzes 25%, the mean latest completed mock result across tools 25% and completed capstone steps 15%. Unattempted tools count as zero. Tool bars use 35% labs, 30% quizzes and 35% mock scores. Grafana and ELK share the observability lab with Prometheus.
- Console walkthroughs are optional and read-only apart from budget configuration. Alerts do not stop spending. Do not create billable clusters. The three projects use local stand-ins and design exercises for cloud steps. No Terraform, Vault or cloud executable is included or needed by the application. For open-source local practice, use compatible OpenTofu and OpenBao commands in place of terraform and vault after checking the feature versions.

## Extend the curriculum

Use new, stable positive IDs. Preserve existing IDs and project step ordering so saved progress remains meaningful. Run npm run seed after editing content. It updates or inserts rows without deleting older ones. Restart the server and run the tests.

1. **Day** — append a sequential record in content/day.json with id, phase, title, toolId and objectives. Write content/days/ID.md. Add one lab and one quiz with that dayId. Quiz items contain prompt, four choices, zero-based correct and explanation. Change the fixed 40-day display copy if extending the duration.
2. **Tool** — add id, name, commands and terms to content/tool.json. Each command or term is a two-string pair. Create content/tools/ID.md with the same sections as an existing guide. Reference the ID from a day and add flashcards and questions. A tool needs a question to appear in the full mock.
3. **Lab** — use content/lab.json. Each day has one unique lab. Copy a non-Docker entry, set id, dayId, scenario, guide and initial JSON with files including evidence.log, services and flags. Each step needs task, command, output and a distinct key. End with key verified. Avoid reserved help, ls and status commands. Keep any new state transitions pure in server/shell.js and test both passing and incomplete commands.
4. **Question** — append id, toolId, level, type, prompt, answer, keyPoints and mistakes to content/question.json. Use junior, mid, senior or architect. Use Conceptual, Troubleshooting, Scenario or System design. Each key point is a phrase with optional pipe-separated alternatives such as rollback|roll back|revert. Include each concept in the model answer. Run npm test to verify it earns 10.

## Independent practice

Visit /practice on the deployed site, with or without a course account. All 40 task simulations and 19 incident tickets are available immediately. Use the tool filter, search by symptom or choose Surprise me. The incident shell accepts a limited vocabulary. Type help to see it, history to review commands or clear to clear the terminal display. Changes affect only the exercise. Each incident requires two observations in either order, a corrective command and a verification probe after the change.

Practice progress and transcripts are local to this browser profile and site origin. They are shared across users of the same browser profile. Only supported exercise commands are saved. Use a separate browser profile on shared devices. Practice does not count toward account readiness, course checkpoints or streaks. Add incidents to client/src/incidents.js and test response paths with npm test. Netlify uses a direct deploy of the source tree. Publish new updates there after pushing the devops-path branch to GitHub.
