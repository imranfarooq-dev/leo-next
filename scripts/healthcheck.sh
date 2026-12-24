#!/usr/bin/env bash
set -euo pipefail

# Poll the running container's health endpoint until it returns 200.

URL="${HEALTH_URL:-http://127.0.0.1:3000/api/health}"
RETRIES="${RETRIES:-30}"
SLEEP="${SLEEP:-2}"

for attempt in $(seq 1 "$RETRIES"); do
  code="$(curl -s -o /dev/null -w '%{http_code}' "$URL" || true)"
  if [ "$code" = "200" ]; then
    echo "healthy: $URL"
    exit 0
  fi
  echo "attempt ${attempt}/${RETRIES}: got '${code}', retrying in ${SLEEP}s"
  sleep "$SLEEP"
done

echo "unhealthy: $URL did not return 200 after ${RETRIES} attempts" >&2
exit 1
