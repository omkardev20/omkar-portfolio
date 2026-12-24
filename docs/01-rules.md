# Rules for learning cloud on these projects

Follow these in order. Skip a rule only if the step is already done and you can prove it.

## Rule 1 — Learn by deploying your own apps

Use Vistora first, then SlotSync. You already know the code, so every cloud error will teach a real idea: environment variables, databases, HTTPS, CORS, logs.

## Rule 2 — One change at a time

Finish one step, write down what you did, then move on. If login breaks, you should know whether the last change was the database, the API host, or the frontend URL.

## Rule 3 — Local first, cloud second

Before any deploy:

1. API starts locally.
2. Frontend starts locally.
3. You can log in locally.
4. Tests pass locally.

A broken local app will stay broken in the cloud.

## Rule 4 — Secrets never go in Git

- Keep real values in `.env` on your machine.
- Keep production values in the host dashboard: Render, Railway, Vercel, Neon, Turso.
- Commit only `.env.example`.
- Never put `JWT_SECRET`, database passwords, or Turso tokens in the React app. Anything that starts with `VITE_` is visible in the browser.

## Rule 5 — Use free tiers while learning

Good first stack:

- Frontend: Vercel
- API: Render or Railway
- Vistora database: Neon PostgreSQL
- SlotSync database: Turso

Stay on free plans. Turn off or delete unused services so you do not get a surprise bill. Add a billing alert if the provider asks for a card.

## Rule 6 — Production is not development

Before a public URL goes on your resume:

- `NODE_ENV=production`
- New secrets, different from local ones
- CORS allows only your real frontend origin
- HTTPS on every public URL
- Demo passwords and fixed OTPs are treated as development-only

Vistora currently uses fixed development OTPs. That is fine for a learning deploy if the README says so. It is not fine to present the app as a real rental product.

## Rule 7 — The browser origin must match the API allow-list

If the frontend is `https://vistora-web.vercel.app`, the API must allow exactly that origin. A trailing slash, `http` instead of `https`, or a preview URL will fail CORS.

## Rule 8 — Health checks must pass

Every API deploy needs a URL you can open:

- Vistora: API root or `/docs`
- SlotSync: `/health` and `/ready`

If the health check fails, do not deploy the frontend yet.

## Rule 9 — Read the logs before changing code

When a deploy fails:

1. Open the host logs.
2. Copy the first real error.
3. Check env vars.
4. Only then change code.

Most first deploys fail because a variable is missing, SSL is off for hosted Postgres, or `PORT` is ignored.

## Rule 10 — Write what you learned the same day

After each project, add a short deploy section to that repo README:

- Live frontend URL
- Live API URL
- Where the database lives
- Which env vars the host needs
- One problem you hit and how you fixed it

That note is what you will say in an interview.

## Rule 11 — Finish one live project before starting AWS

PaaS first: Vercel, Render, Neon, Turso. After both apps are live, learn Docker on SlotSync. After Docker works, learn one AWS path: IAM user, S3 or RDS, and one compute service. Do not collect cloud certificates before a project is online.

## Rule 12 — Stop when the checklist is true

A project counts as “cloud basics done” only when all of these are true:

- Frontend opens on a public HTTPS URL
- API opens on a public HTTPS URL
- Database is hosted, not on your laptop
- You can log in from the live frontend
- Secrets are not in GitHub
- README has the live links
- You can explain the path: browser → frontend host → API host → database
