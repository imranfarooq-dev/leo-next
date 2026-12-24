# leo-next

[![CI](https://github.com/imranfarooq-dev/leo-next/actions/workflows/ci.yml/badge.svg)](https://github.com/imranfarooq-dev/leo-next/actions/workflows/ci.yml)

The Leo frontend, built with Next.js and deployed on Vercel.

## Tech stack

- **Framework**: Next.js
- **UI**: React, Tailwind CSS, Radix UI components
- **State Management**: Zustand
- **Authentication**: Clerk
- **Forms & Editors**: TipTap
- **Monitoring**: Sentry
- **Payments**: Stripe

## Environment setup

This project uses several environment variables for configuration. Create the following files:

- `.env.local` - Local development variables
- `.env.development` - Development environment variables
- `.env.production` - Production environment variables

Copy the variables from `.env.example` to get started.

## Development

### Running locally

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at http://localhost:3000

### Code quality tools

This project uses:
- ESLint for code linting
- Prettier for code formatting
- TypeScript for static type checking
- Husky for git hooks

## Deployment

### Development environment

To deploy to the development environment:

```bash
git push origin dev
```

This will trigger a Vercel deployment to the development environment.

### Production environment

To deploy to production:

```bash
git push origin prod
```

This will trigger a Vercel deployment to the production environment.

## Other commands

- `npm run build` - Build the application for production
- `npm run start` - Start the production server
- `npm run lint` - Run ESLint

## Monitoring

The application uses Sentry for error tracking and monitoring. Check the Sentry dashboard for error reports and performance monitoring.