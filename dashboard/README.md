# Friends of Timothy Admin

Standalone React + TypeScript frontend for the Friends of Timothy administration dashboard.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Set `VITE_API_BASE_URL` in `.env.local` to the NestJS API base URL, ending in
`/api/v1`. Sign in with an authorized admin account, then open `/lighthouse`
to manage church links or `/events` to create and manage events and coverage.
Only published events are returned by the public API consumed by the mobile app;
the mobile app's `API_BASE_URL` must point to the same backend.

## Validation

```powershell
npm run typecheck
npm test
npm run build
```

## Current phase

The dashboard includes admin authentication, user management, LightHouse links,
and event/coverage management. It supports English and Arabic dashboard UI and
English, Arabic, and German event and link content.
