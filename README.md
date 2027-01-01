# MSK's DevOps Flow 2.0

React + TypeScript learning workspace. This development branch builds from source. Version 1 remains on main.

## Run locally

Use Node 22.12+ or Node 24 and npm.

    npm ci
    npx tsc --noEmit
    node verify.mjs
    npm run build
    npm start

The preview command serves the built static assets. For Cloudflare Pages use the repository root, build command npm run build and output directory dist. Set the branch explicitly. The Version 1 no-build configuration is incompatible with this branch. Do not switch production until a preview has passed.

## Learning

Use Learning path for a 30-day sequence. Every tool has an English overview, Telugu supplements, ten concepts, five guided and five independent command steps, one four-stage incident and 50 structured interview prompts. Interview questions use shared templates. The eight project briefs link to relevant labs. The checkout release project is a separate decision simulation. Timed tests sample ten definitions. Progress, CV fields, answers and bookmarks are per browser origin, not synchronized to an account. Avoid shared computers.

All built-in commands and sample outputs are simulated, including the xterm.js playground. The external JSLinux link opens a separate Alpine emulator for actual shell exercises. No real cloud resources are provisioned. Configuration editor checks compare text with reference examples, not syntax or live execution.

## Optional services

Guest mode works without environment settings. To enable sign-in set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (publishable client key only) before building. Set VITE_AUTH_PROVIDERS=google,github only after enabling both providers (or list just the one enabled). Enable email and configure the Google and GitHub OAuth providers in Supabase. Register provider callbacks as shown in the Supabase dashboard and set the application site and redirect URLs to the deployed origin. Rebuild. Never put a service role or OAuth secret into frontend variables. Sign-in does not upload personal study data.

The coach uses window.LanguageModel if the browser and device support it and the user chooses to invoke it. A model download may be required. Otherwise the course reference is accessible without a model. Do not paste sensitive information. There is no paid AI service configured.

## Structure

main.tsx contains the pages and local state. course.ts builds the question bank, practice projects and examples. data.json contains the lab records. topics.ts and te.ts supply topic definitions and Telugu supplements. Monaco loads on demand. Run node verify.mjs after editing data.
