# After both projects are live

Use this only when the Vistora and SlotSync checklists are done.

## 1. Put the links where people look

Add live URLs to:

- Vistora API README
- vistora-web README
- SlotSyncAPI README
- slotsyncWeb README
- Your GitHub profile README
- This portfolio, next to each case

A recruiter should reach a working login in one click.

## 2. Resume lines you can honestly use

Use these only if you actually did the deploy:

- Deployed Vistora with a React frontend on Vercel, a Fastify API on Render, and PostgreSQL on Neon.
- Deployed SlotSync with a Vercel frontend proxy, an Express API on Render, and a Turso database.
- Containerised the SlotSync API with Docker and kept secrets in host environment variables.

Do not write “AWS” or “cloud architect” unless you later deploy on AWS and can explain what you did.

## 3. Interview answers to practise

1. Walk through a live login: browser → frontend host → API → database.
2. Where do secrets live in production?
3. Why does Vistora need `CLIENT_URL`?
4. Why does SlotSync prefer a Vercel `/api` proxy?
5. What is the difference between `/health` and `/ready`?
6. What does Docker give you that `npm start` on your laptop does not?
7. What would you change before real users: real OTP provider for Vistora, backups, monitoring, custom domain.

## 4. Next cloud step, after PaaS

Only after both apps are live:

1. Create an AWS free-tier account.
2. Learn IAM: one user, no root access for daily work, MFA on.
3. Put one static file in S3, or one Postgres database on RDS.
4. Run the SlotSync container on one small compute service.
5. Write the same README note: URL, secrets, one failure you fixed.

That is enough cloud for the jobs that say “cloud basics” at your experience level.

## 5. Weekly rhythm

- Week 1: Vistora live
- Week 2: SlotSync live
- Week 3: Docker + README + portfolio links
- Week 4: one AWS practice deploy

If a week slips, finish the live URL before starting the next tool.
