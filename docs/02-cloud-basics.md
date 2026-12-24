# Cloud basics, mapped to your projects

Learn each word by pointing at Vistora or SlotSync. If you cannot point at a real piece of your app, you do not know the word yet.

## 1. What “the cloud” means here

Your laptop runs the app today. A cloud host runs the same app on a machine you do not own, with a public URL.

For these projects you will use **PaaS**: you push code, the host builds and runs it. Render, Railway, and Vercel are PaaS. AWS EC2 is closer to **IaaS**: you manage more of the machine yourself.

## 2. The three parts of both apps

| Part | Vistora | SlotSync | Cloud job |
| --- | --- | --- | --- |
| Frontend | `vistora-web` on Vite | `slotsyncWeb` on Vite | Static hosting, usually Vercel |
| API | Fastify on port 5000 | Express on port 3000 | Web service, usually Render |
| Database | PostgreSQL | libSQL / Turso | Managed database |

Interview line: “The browser loads the frontend. The frontend calls the API. The API talks to the database.”

## 3. Region

A region is the city where the machine lives, for example Mumbai, Singapore, or Frankfurt. Put the API and database in the same region so login stays fast.

## 4. Environment variables

Config that changes between laptop and production:

- Vistora: `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `CLIENT_URL`
- SlotSync: `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `CORS_ORIGINS`, `COOKIE_SAMESITE`

The code stays the same. The values change.

## 5. Build vs start

- **Build**: install packages and, for SlotSync, compile TypeScript (`npm run build`).
- **Start**: run the server (`npm start`).

Vercel builds the React app into static files. Render builds and then starts the API.

## 6. Port and HTTPS

Locally you choose the port. On Render or Railway the host gives you `PORT`. Your app must listen on `process.env.PORT`.

Public URLs must be `https://`. Browsers treat `http://` APIs as unsafe, and SlotSync cookies marked `Secure` will not travel on plain HTTP.

## 7. CORS

CORS is the API saying which frontend origins may call it.

- Vistora uses `CLIENT_URL`
- SlotSync uses `CORS_ORIGINS`

Localhost is already allowed in development. Production needs the live frontend URL.

## 8. Managed database

You do not install Postgres on the API server. Neon or Turso runs the database, and your API connects with a host URL and password or token.

Vistora needs `DB_SSL=true` for Neon and most hosted Postgres providers.

## 9. Reverse proxy

Render sits in front of your API. The app should trust that proxy so rate limiting sees the real client IP. Vistora has `TRUST_PROXY=true` for this.

## 10. Health check

A health URL tells the host the process is alive. SlotSync already has `/health` and `/ready`. Use `/ready` when you care that the database is reachable too.

## 11. CI/CD

- **CI**: on every push, run tests.
- **CD**: if tests pass, deploy.

SlotSync already has a GitHub Actions pipeline. After the app is live, connect the host so `main` deploys automatically.

## 12. Docker

A container is a box with Node, your built app, and production dependencies. SlotSync already has a `Dockerfile`. The README says it is not tested yet, so testing it is part of this learning path.

## 13. Cookies vs tokens, and why SlotSync is harder to deploy

Vistora keeps JWTs in `localStorage` and sends them in headers. Cross-site deploy is mostly CORS + `VITE_API_URL`.

SlotSync keeps the session in an `HttpOnly` cookie. If the frontend is `something.vercel.app` and the API is `something.onrender.com`, many browsers treat that cookie as third-party and may drop it. The SlotSync README recommends proxying `/api` through Vercel so the browser sees one origin.

## 14. What job posts usually mean by “cloud”

For a 1.5 year full stack role, they usually want you to be able to:

1. Deploy a frontend and an API
2. Connect a hosted database
3. Keep secrets out of Git
4. Explain HTTPS, env vars, and logs
5. Know Docker at a basic level
6. Know that AWS has IAM, S3, RDS, and compute

You do not need Kubernetes for this stage.

## 15. Study order

1. Deploy Vistora on Vercel + Render + Neon
2. Deploy SlotSync on Vercel + Render + Turso
3. Run the SlotSync Docker image locally
4. Add or confirm GitHub Actions
5. Only then open an AWS free-tier account and repeat one deploy there
