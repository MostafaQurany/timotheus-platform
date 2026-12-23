# One application on one domain

**Why:** the owner wants the Academy, the dashboard and the API on `tma-academy.eu`, without a subdomain for each.

| Path | Served by |
|---|---|
| `/api/v1`, `/api/docs`, `/health`, `/uploads`, `/webhooks` | NestJS API (paths unchanged) |
| `/dashboard` | Built Vite dashboard |
| everything else, including `/api/auth`, `/api/admin`, `/api/academy`, `/api/media`, `/api/health` | Next.js Academy |

## Approaches
- **One Node application (chosen):** one website, one deployment, one set of settings. All three restart together.
- Three applications behind a proxy: subdomains would still exist.
- Path rules in `.htaccess`: Hostinger generates that file, so changes can be lost.

## Decisions
- `SERVE_WEBSITE=true` turns it on. Without it the API runs alone, so local development, Docker and CI keep working.
- Hostinger permits one managed HTTP socket and refuses loopback connections to the application's own ports (found on the first live deployment). The Academy therefore calls the API in memory, without the network.
- `npm run release` builds locally and creates a ZIP with compiled output only. The server installs runtime packages and does not compile.
- Non-goals: database, API or visual changes.

## Checks
Unit tests for routing; `test:integration` and `test:browser` against the extracted ZIP on one origin, started through a stand-in for Hostinger's launcher.
