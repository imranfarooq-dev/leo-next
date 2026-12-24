# Deployment

This document describes how `leo-next` is containerized, published, and deployed.

## Architecture

```
GitHub (push to main / tag v*)
        │
        ▼
docker-publish workflow  ──build──►  Docker image (Next.js standalone)
        │                              ghcr.io/imranfarooq-dev/leo-next:latest
        │                              ghcr.io/imranfarooq-dev/leo-next:<sha>
        ▼
   GHCR (GitHub Container Registry)
        │
        ▼
deploy workflow (self-hosted macOS runner)  ──►  docker compose pull && up -d
                                      service: web  ·  port: 3000  ·  network: edge
```

Deployment runs on a **self-hosted GitHub Actions runner** on the user's own Mac
(Docker Desktop), not over SSH. See `RUNNER-SETUP.md` to register the runner. Until
the runner exists, deploy jobs queue and never fail.

- The app is built with Next.js `output: "standalone"`, producing a self-contained
  server copied into a slim non-root `node:20` runtime image.
- The container serves on port `3000` and exposes `GET /api/health` returning
  `200 {"status":"ok"}`. Both the image `HEALTHCHECK` and the compose healthcheck
  poll it.
- The compose service is named `web` and joins an external-style `edge` network so a
  reverse proxy (Traefik/Nginx) on the same network can route to it.

## Build-time vs runtime secrets

Next.js inlines `NEXT_PUBLIC_*` values at **build** time. The build also fails hard
without a Stripe publishable key and valid-format Clerk keys. To keep CI green
without leaking secrets, the image is built with **non-secret placeholder** public
keys passed as build args. Real secret values are provided at **runtime** on the
server via the container environment.

For a production image that bakes real public keys, run the `docker-publish`
workflow on a `v*` tag with the real values stored as repository secrets (the
workflow prefers a secret when present and falls back to the placeholder otherwise).

### Build args (public, placeholder-safe)

| Build arg | Purpose |
| --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk frontend key (valid format required) |
| `CLERK_SECRET_KEY` | Clerk server key (placeholder at build) |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Clerk sign-in route |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Clerk sign-up route |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FORCE_REDIRECT_URL` | Post sign-in redirect |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FORCE_REDIRECT_URL` | Post sign-up redirect |
| `NEXT_PUBLIC_BACKEND_ENDPOINT` | API base URL |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `NEXT_PUBLIC_SENTRY_DSN` | Sentry DSN |

### Runtime environment (the runner's `.env`)

Set real values in a `.env` next to `docker-compose.yml` on the self-hosted runner,
in its working directory for this repo (see `.env.example` and `RUNNER-SETUP.md`):

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=
NEXT_PUBLIC_CLERK_SIGN_UP_URL=
NEXT_PUBLIC_CLERK_SIGN_IN_FORCE_REDIRECT_URL=
NEXT_PUBLIC_CLERK_SIGN_UP_FORCE_REDIRECT_URL=
NEXT_PUBLIC_BACKEND_ENDPOINT=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
NEXT_PUBLIC_SENTRY_DSN=
```

`CLERK_SECRET_KEY` is the only true server secret in that list; the rest are public.

### GitHub repository / environment secrets

Publish (`docker-publish`): `GITHUB_TOKEN` is used automatically for GHCR. Optionally
set the `NEXT_PUBLIC_*` secrets above to bake real public keys into a tagged image.

Deploy (`deploy`): runs on a self-hosted macOS runner and uses the automatic
`GITHUB_TOKEN` (`packages: read`) to log in to GHCR. No SSH or server secrets are
required. Register the runner per `RUNNER-SETUP.md`.

## Commands

Local:

```
make build      # build the image with placeholder public keys
make up         # build + start the stack (docker compose up -d --build)
make health     # poll http://127.0.0.1:3000/api/health until 200
make logs       # follow web logs
make config     # validate docker-compose.yml
make down       # stop the stack
```

Runner (one-time): register the self-hosted runner (`RUNNER-SETUP.md`), create
`.env` in its working dir, and `docker network create edge`.

Deploy a new release:

```
# Push to main, or GitHub → Actions → Deploy → Run workflow
# or directly on the runner host:
make deploy     # docker compose pull && docker compose up -d
```

## CI/CD workflows

- `.github/workflows/ci.yml` — lint + type check (unchanged).
- `.github/workflows/docker-publish.yml` — builds and pushes the image to GHCR on
  push to `main` and on `v*` tags.
- `.github/workflows/deploy.yml` — deploys on push to `main` (and manual
  `workflow_dispatch`) via a self-hosted macOS runner: GHCR login, `docker compose
  pull`, `docker compose up -d`, image prune. See `RUNNER-SETUP.md`.
