// This file configures the initialization of Sentry on the client.
// The config you add here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

const ENVIRONMENT = process.env.NEXT_PUBLIC_ENVIRONMENT || "development";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Add optional integrations for additional features
  integrations: [Sentry.replayIntegration()],

  // Environment-specific sampling rates
  tracesSampleRate: 1.0,

  // Session replay sampling rates
  replaysSessionSampleRate: 1.0,
  replaysOnErrorSampleRate: 1.0,

  // Enable debug mode in development
  debug: ENVIRONMENT === "development",

  // Set the environment
  environment: ENVIRONMENT,

  // Ignore common browser extensions errors and local dev URLs
  ignoreErrors: [
    // Browser extensions
    /^chrome-extension:\/\//,
    /^moz-extension:\/\//,
    // Local dev
    /^localhost$/,
    /^127\.0\.0\.1$/,
    // Common browser API errors that are not actionable
    "ResizeObserver loop limit exceeded",
    "ResizeObserver loop completed with undelivered notifications",
  ],
});
