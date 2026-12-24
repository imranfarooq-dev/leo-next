#!/usr/bin/env bash
set -euo pipefail

# Pull the latest published image and (re)start the stack.
# Run this on the deployment server from the directory holding docker-compose.yml
# and the runtime .env file.

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "${DEPLOY_PATH:-$ROOT_DIR}"

docker compose pull
docker compose up -d
docker compose ps
