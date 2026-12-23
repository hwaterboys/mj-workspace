# Deploying SubScope

SQLite needs a persistent disk, and only **one** running instance (never scale to 2+ machines/replicas).
Env vars: `SITE_URL` (public URL, used in feeds/emails), `ADMIN_PASSWORD` (secret), `DATABASE_PATH` (on the volume).
Email stays in **outbox mode** (no `RESEND_API_KEY`): signups are stored and alerts are queued in `/admin` instead of sent.

## Fly.io (preferred)
Files: `Dockerfile`, `fly.toml` (volume `subscope_data` mounted at `/data`, DB at `/data/subscope.db`), `deploy-fly.sh`.
1. `~/.fly/bin/flyctl auth login` (browser flow), or `fly auth signup`.
2. If `subscope-tracker` is taken, change `app` and `SITE_URL` in `fly.toml`.
3. `./deploy-fly.sh`. Creates the app and the 1GB volume in `ord`, generates the admin password into
   `/workspace/subscope-notes/admin-password-prod.txt` (chmod 600) and sets it as a secret, then deploys a single machine.
4. URL: `https://<app>.fly.dev`. Machines auto-stop when idle and auto-start on request (first hit after idle takes a couple of seconds).
Cost: Free plan. With no card, it's a one-time $1 credit that expires after 7 days. After that, add a card to get $5/month of usage,
which covers a shared-cpu-1x/512MB machine with a 1GB volume. Backup: `fly ssh console -C "cat /data/subscope.db" > backup.db` (or volume snapshots).

## Railway (fallback)
1. `npm i -g @railway/cli && railway login`, then `railway init` in this folder.
2. `railway up` (Railway detects the `Dockerfile`; it sets `PORT`, which the container honors).
3. In the service: add a **Volume** mounted at `/data`; set variables `DATABASE_PATH=/data/subscope.db`,
   `ADMIN_PASSWORD=<strong secret>`, `SITE_URL=https://<service>.up.railway.app` (after `railway domain` generates it).
4. Keep replicas at 1.
Cost: 30-day trial with a one-time $5 credit, no card. After that, the Free plan ($1/month, no card): services sleep when idle, 1 volume of 0.5GB, enough for SubScope.
Always-on needs Hobby ($5/month, card required).
