# SlotSync cloud guide

Goal: a public SlotSync where the React app, Express API, and Turso database all run off your laptop.

Do this after Vistora. SlotSync is the better second project because sessions live in cookies, and cookies make cloud deploy stricter.

Repos:

- API: [github.com/omkarswami20/SlotSyncAPI](https://github.com/omkarswami20/SlotSyncAPI)
- Web: [github.com/omkarswami20/slotsyncWeb](https://github.com/omkarswami20/slotsyncWeb)

Stack for this guide:

- Database: [Turso](https://turso.tech)
- API: Render, using the repo `render.yaml`
- Frontend: Vercel, using the repo `vercel.json` proxy

The API needs Node.js 22 or newer.

---

## Step 1 — Run SlotSync locally

1. In `SlotSyncAPI`:

```bash
npm install
copy .env.example .env
```

2. Keep the local database first:

```env
TURSO_DATABASE_URL=file:./data/local.db
CORS_ORIGINS=http://localhost:5173
COOKIE_SAMESITE=lax
```

3. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`, then:

```bash
npm run seed:admin
npm run dev
```

4. Confirm:

- API: `http://localhost:3000`
- Docs: `http://localhost:3000/docs`
- Health: `http://localhost:3000/health`
- Tests: `npm test`

5. In `slotsyncWeb`:

```bash
npm install
npm run dev
```

6. Open `http://localhost:5173` and log in.

**Check:** local login works, and `/health` returns OK.

---

## Step 2 — Create the Turso database

1. Create a Turso account.
2. Create a database.
3. Copy:
   - database URL, like `libsql://DBNAME-ORG.REGION.turso.io`
   - a read-write auth token
4. Keep the token out of Git.

**Check:** you have the URL and token saved in a private note or password manager.

---

## Step 3 — Point the local API at Turso

1. Update local `.env`:

```env
TURSO_DATABASE_URL=libsql://YOUR-DB.turso.io
TURSO_AUTH_TOKEN=your-token
```

2. Run migrations / `npm run seed:admin` again so the hosted database gets tables and the admin user.
3. Start the API and log in from the local frontend.

**Check:** local API + local frontend + Turso work together.

---

## Step 4 — Deploy the API to Render

The repo already includes `render.yaml`.

1. Push the latest `SlotSyncAPI` code to GitHub.
2. In Render, create a Blueprint or Web Service from that repo.
3. Confirm:
   - Build: `npm ci && npm run build`
   - Start: `npm start`
   - Health check: `/health`
   - `NODE_ENV=production`
   - `NODE_VERSION=22`
4. Set the secret env vars in the dashboard:

```env
TURSO_DATABASE_URL=libsql://YOUR-DB.turso.io
TURSO_AUTH_TOKEN=your-token
CORS_ORIGINS=https://YOUR-FRONTEND.vercel.app
COOKIE_SAMESITE=lax
```

`CORS_ORIGINS` can wait until Step 6 if you do not have the Vercel URL yet. Use `COOKIE_SAMESITE=lax` because this guide uses the Vercel proxy.

5. Deploy.
6. Open:
   - `https://YOUR-API.onrender.com/health`
   - `https://YOUR-API.onrender.com/ready`
   - `https://YOUR-API.onrender.com/docs`

**Check:** `/health` and `/ready` both succeed on the public URL.

The README says migrations run on first boot. If `/ready` fails, read the Render logs and confirm the Turso URL and token.

---

## Step 5 — Create the production admin

Admin accounts are not created through the API.

From a shell with production env vars:

```bash
npm run build
npm run seed:admin:prod
```

Use a strong admin password that is not your local password.

**Check:** you can log in as admin through the live `/docs` page.

---

## Step 6 — Deploy the frontend with the API proxy

This is the important SlotSync step. The session cookie works best when the browser talks to one origin.

1. In `slotsyncWeb/vercel.json`, replace `YOUR-API-NAME.onrender.com` with your real Render host.
2. Keep the SPA rewrite that sends other routes to `index.html`.
3. Import `slotsyncWeb` into Vercel.
4. **Do not set** `VITE_API_URL`. The README says the proxy setup leaves it empty so the browser calls `/api` on the Vercel domain.
5. Deploy and copy the Vercel URL.
6. In Render, set:

```env
CORS_ORIGINS=https://YOUR-FRONTEND.vercel.app
COOKIE_SAMESITE=lax
```

**Check:** live login works, and DevTools shows requests going to `https://YOUR-FRONTEND.vercel.app/api/...`, not directly to Render.

---

## Step 7 — Understand the cookie rule

Memorise this table from the SlotSync README:

| Setup | Cookie setting | Use it? |
| --- | --- | --- |
| Localhost frontend to localhost API | `lax` | Yes, local |
| Vercel proxies `/api` to Render | `lax` | Yes, production default |
| Vercel calls Render directly | `none` + HTTPS | Only as a fallback |

Direct cross-site cookies fail in Safari, Brave, and strict Firefox. If login works in Chrome and fails in Safari, you are probably on the direct setup.

**Check:** you can explain why the proxy exists.

---

## Step 8 — Run the Docker image locally

The repo has a `Dockerfile`. The README says it is not tested yet. This step is your Docker practice.

1. Install Docker Desktop.
2. From `SlotSyncAPI`:

```bash
docker build -t slotsync-api .
docker run --rm -p 3000:3000 --env-file .env slotsync-api
```

3. Open `http://localhost:3000/health`.
4. If the build fails, read the error and fix the Dockerfile or missing files. The current Dockerfile copies `package*.json`, `tsconfig.json`, `src`, and `migrations`, then starts `node dist/server.js`.

**Check:** the container answers `/health` on your machine.

Do not put `.env` inside the image. Pass env vars at `docker run` time.

---

## Step 9 — Confirm CI

SlotSyncAPI already has GitHub Actions.

1. Open the Actions tab on GitHub.
2. Push a tiny README change on a branch, or re-run the latest workflow.
3. Confirm install, lint/typecheck, and tests run.

**Check:** the latest workflow is green.

Later you can connect Render auto-deploy so a green `main` build goes live. Do that only after manual deploys already work.

---

## Step 10 — Production safety pass

1. `.env` is not in GitHub.
2. Turso token is only in Render and your password manager.
3. `DOCS_ENABLED` can stay true for a portfolio demo. Turn it off if you ever put real user data in the app.
4. Live login, booking, and logout work.
5. README has the live frontend and API links.

**Check:** you can demo SlotSync from a phone on mobile data, not only from your laptop.

---

## Step 11 — Write the learning note

```md
## Live deploy

- Frontend:
- API:
- Database: Turso
- Host: Render
- Frontend proxy: Vercel `/api` → Render

What I learned:
- Cookie sessions need a same-site setup or a proxy
- Turso URL and token are production secrets
- Docker runs the same API without my local Node install
```

---

## SlotSync done checklist

- [ ] Local app works
- [ ] Turso database exists
- [ ] Local API can use Turso
- [ ] Render `/health` and `/ready` pass
- [ ] Production admin exists
- [ ] Vercel proxy is pointed at the real API
- [ ] Live login works
- [ ] Docker image runs locally
- [ ] GitHub Actions is green
- [ ] README has live links
