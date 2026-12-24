# Vistora cloud guide

Goal: a public Vistora where the React app, Fastify API, and PostgreSQL all run off your laptop.

Repos:

- API: [github.com/omkarswami20/Vistora-API](https://github.com/omkarswami20/Vistora-API)
- Web: [github.com/omkarswami20/vistora-web](https://github.com/omkarswami20/vistora-web)

Stack for this guide:

- Database: [Neon](https://neon.tech) PostgreSQL
- API: [Render](https://render.com) Web Service
- Frontend: [Vercel](https://vercel.com)

Do the steps in order. Tick a step only when the check at the bottom of that step is true.

---

## Step 1 — Run Vistora locally

1. Start PostgreSQL locally, or use a Neon database even for local work.
2. In `Vistora-API`:

```bash
npm install
copy .env.example .env
```

3. Fill `.env`. Required keys from the repo:

- `DB_HOST`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`
- `JWT_SECRET` — at least 16 characters

4. Create tables and demo users:

```bash
npm run migrate
npm run seed
npm run dev
```

5. Confirm:

- API: `http://localhost:5000`
- Docs: `http://localhost:5000/docs`
- Tests: `npm test`

6. In `vistora-web`:

```bash
npm install
npm run dev
```

7. Open `http://localhost:5173` and log in with a seeded demo account. OTPs are development values printed by `npm run seed`.

**Check:** you can log in locally, and `npm test` passes.

---

## Step 2 — Create the hosted database

1. Create a Neon account.
2. Create a project in a region close to you, for example Singapore or Mumbai if available.
3. Copy the connection details: host, database name, user, password.
4. In Neon, confirm SSL is required. Vistora should use `DB_SSL=true` for hosted Postgres.

**Check:** you can see the empty database in the Neon dashboard.

---

## Step 3 — Point the local API at Neon

This proves the cloud database works before you deploy the API.

1. Update local `.env`:

```env
DB_HOST=your-neon-host
DB_NAME=your-neon-db
DB_USER=your-neon-user
DB_PASSWORD=your-neon-password
DB_PORT=5432
DB_SSL=true
JWT_SECRET=a-new-long-local-secret
NODE_ENV=development
PORT=5000
```

2. Run migrate and seed again against Neon.
3. Start the API and log in from the local frontend.

**Check:** local API + local frontend + Neon database all work together.

If this fails, fix database SSL, host, or password before touching Render.

---

## Step 4 — Deploy the API to Render

1. Push the latest `Vistora-API` code to GitHub.
2. In Render: **New → Web Service** → connect `Vistora-API`.
3. Settings:
   - Runtime: Node
   - Build command: `npm install`
   - Start command: `npm start`
   - Health check path: `/docs` if `/health` does not exist
4. Add environment variables in the Render dashboard. Do not upload `.env`.

```env
NODE_ENV=production
DB_HOST=your-neon-host
DB_NAME=your-neon-db
DB_USER=your-neon-user
DB_PASSWORD=your-neon-password
DB_PORT=5432
DB_SSL=true
JWT_SECRET=a-new-production-secret-different-from-local
CLIENT_URL=https://YOUR-FRONTEND.vercel.app
TRUST_PROXY=true
LOG_LEVEL=info
```

`CLIENT_URL` can be a placeholder until Step 6. You will edit it after Vercel gives you the real URL.

5. Deploy.
6. Open `https://YOUR-API.onrender.com/docs`.

**Check:** Swagger loads on the public API URL.

If the deploy fails, open Render logs. Common causes: missing env var, `DB_SSL` left false, or the start command pointing at the wrong file. The repo start script is `npm start`, which runs `node src/index.js`.

---

## Step 5 — Migrate and seed the production database

The API being up does not mean tables exist.

From your laptop, with production DB values in a temporary local env, or from a Render shell if you have one:

```bash
npm run migrate
npm run seed
```

Use the Neon production database, not your old local database.

**Check:** Swagger can complete a login or OTP request against the live API. Remember that current OTPs are fixed development values.

---

## Step 6 — Deploy the frontend to Vercel

1. Push `vistora-web` to GitHub.
2. In Vercel: import `vistora-web`.
3. Framework: Vite.
4. Build command: `npm run build`
5. Output directory: `dist`
6. Add a build-time variable:

```env
VITE_API_URL=https://YOUR-API.onrender.com
```

The frontend README says a deployed client needs `VITE_API_URL` at build time. If you change this value later, redeploy the frontend.

7. Deploy and copy the Vercel URL.

**Check:** the live site opens. Login may still fail until CORS is updated.

---

## Step 7 — Connect frontend and API

1. In Render, set:

```env
CLIENT_URL=https://YOUR-FRONTEND.vercel.app
```

No trailing slash. Use `https`.

2. Redeploy the API if Render does not restart on env change.
3. Open the live frontend and log in.
4. Open browser DevTools → Network. Confirm API calls go to the Render URL and are not blocked by CORS.

**Check:** live login works from the Vercel site.

---

## Step 8 — Production safety pass

1. Confirm `.env` is not in GitHub.
2. Confirm production `JWT_SECRET` is not the local one.
3. Confirm Neon password is not in the frontend repo.
4. Open the live site in a private window and log in again.
5. Hit a wrong password or bad OTP and confirm the API returns a clean error, not a stack trace.
6. Add the live URLs to both READMEs.

**Check:** a stranger can open the frontend, and you can explain where each secret lives.

---

## Step 9 — Optional custom domain

Do this only after Step 7 works.

1. Buy or use a domain.
2. Add `app.yourdomain.com` on Vercel.
3. Add `api.yourdomain.com` on Render.
4. Update `CLIENT_URL` and `VITE_API_URL`.
5. Redeploy both.

**Check:** both custom domains load over HTTPS.

---

## Step 10 — Write the learning note

Add this to the Vistora API README, in your own words:

```md
## Live deploy

- Frontend:
- API:
- Database: Neon PostgreSQL
- Host: Render

What I learned:
- Hosted Postgres needs SSL
- CLIENT_URL must match the Vercel origin
- VITE_API_URL is baked in at frontend build time
```

**Check:** someone else can open the links and you can walk through the architecture in two minutes.

---

## Vistora done checklist

- [ ] Local app works
- [ ] Neon database exists
- [ ] Local API can use Neon
- [ ] Render API is public
- [ ] Production tables are migrated
- [ ] Vercel frontend is public
- [ ] Live login works
- [ ] Secrets are only in dashboards
- [ ] README has live links
