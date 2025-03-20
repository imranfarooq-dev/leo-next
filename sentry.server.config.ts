// This file configures the initialization of Sentry on the server.
// The config you add here will be used whenever the server handles a request.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

const ENVIRONMENT = process.env.NODE_ENV || "development";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Environment-specific sampling rates
  tracesSampleRate: ENVIRONMENT === "production" ? 0.1 : 1.0,

  // Enable debug mode in development
  debug: ENVIRONMENT === "development",

  // Set the environment
  environment: ENVIRONMENT,

  // Ignore health check endpoints and common server errors
  ignoreErrors: [
    // Health checks
    "GET /api/health",
    // Common server timeouts that are not actionable
    "ETIMEDOUT",
    "ECONNRESET",
    "ECONNREFUSED",
  ],
});
