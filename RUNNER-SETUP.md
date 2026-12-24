# Self-hosted runner setup (macOS)

Deployment runs on a **self-hosted GitHub Actions runner** on your own Mac. The
`deploy` workflow checks out the repo on that machine, logs in to GHCR, pulls the
published image, and runs `docker compose up -d`. There is no SSH and there are no
server secrets to manage.

Until the runner exists, deploy jobs simply queue (and are superseded by newer
runs via `concurrency`). They never fail — nothing goes red before the runner is
online.

## Prerequisites

- **Docker Desktop installed and running** on the Mac (the runner shells out to
  `docker` and `docker compose`).
- A checkout location with a runtime `.env` next to `docker-compose.yml`. The
  Actions checkout provides the compose file; create the `.env` from `.env.example`
  with your real Clerk/Stripe/Sentry values (see `DEPLOYMENT.md`). Place it in the
  runner working directory for this repo, e.g.
  `~/actions-runner/_work/leo-next/leo-next/.env`.

## Register the runner

1. In GitHub: **Settings → Actions → Runners → New self-hosted runner**, choose
   **macOS**. GitHub shows a download block and a registration **token** — the
   token is yours to generate and is short-lived.

2. On the Mac:

   ```
   mkdir -p ~/actions-runner && cd ~/actions-runner
   # download/extract per the page's snippet, then:
   ./config.sh \
     --url https://github.com/imranfarooq-dev/leo-next \
     --token <THEIR_TOKEN> \
     --labels self-hosted
   ```

3. Run it, either in the foreground:

   ```
   ./run.sh
   ```

   or as a background service that survives reboots:

   ```
   ./svc.sh install
   ./svc.sh start
   ```

The workflow targets `runs-on: [self-hosted]`, which matches the default
`self-hosted` label applied above.

## Verify

- **Settings → Actions → Runners** shows the runner as **Idle** (green).
- Push to `main` (or run **Actions → Deploy → Run workflow**). The job should pull
  `ghcr.io/imranfarooq-dev/leo-next:latest` and start the `web` service on port
  `3000`.
- Check locally: `curl http://127.0.0.1:3000/api/health` → `{"status":"ok"}`.

## Notes

- `GITHUB_TOKEN` (provided automatically to the workflow) is used for the GHCR
  login with `packages: read`, so no personal access token is needed in the job.
- `docker image prune -f` runs after each deploy to clear dangling image layers.
- To pause deployments, stop the runner service (`./svc.sh stop`); queued jobs wait
  for it to come back.
