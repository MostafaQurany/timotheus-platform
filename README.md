# Timothy Academy (أكاديمية تيموثاوس) — Backend API

Backend REST API for **Timothy Academy (Timotheus Mission Academy)** built with **NestJS**, **MySQL / MariaDB**, and **TypeORM**.

## Features Implemented
- **Modular Clean Architecture**: Feature modules with controllers, services, entities, DTOs.
- **Authentication Lifecycle**:
  - `POST /api/v1/auth/register` (Account creation with password validation).
  - `POST /api/v1/auth/login` (Argon2id password verification, JWT access token & secure refresh token rotation).
  - `POST /api/v1/auth/refresh` (Refresh token rotation).
  - `POST /api/v1/auth/forgot-password` (Anti-enumeration recovery).
  - `POST /api/v1/auth/reset-password` (Single-use hashed reset tokens).
  - `POST /api/v1/auth/logout` (Session revocation).
  - `GET /api/v1/auth/me` (Protected profile retrieval).
- **MySQL / MariaDB Database Entities**:
  - `users` (UUID primary key, email index, Argon2id hash, role, status).
  - `sessions` (Device IP, user agent, hashed refresh token, rotation timestamps).
  - `password_reset_tokens` (Secure hashed tokens with expiration).
- **Interactive Swagger Documentation**: Automatically available at `/api/docs`.

## Admin API

Admin login and refresh use the existing authentication/session model, but accept
only accounts with the backend-assigned `admin` or `super_admin` role. Protected
admin routes validate the current database role and active session; public
registration continues to create `student` accounts only.

- `POST /api/v1/admin/auth/login`
- `POST /api/v1/admin/auth/refresh`
- `POST /api/v1/admin/auth/logout` *(Bearer token required)*
- `GET /api/v1/admin/auth/me` *(Bearer token required)*
- `POST /api/v1/admin/auth/forgot-password`
- `POST /api/v1/admin/auth/reset-password`
- `GET /api/v1/admin/dashboard/overview` *(Bearer token required)*
- `GET /api/v1/admin/dashboard/registrations?range=7|30|90` *(Bearer token required)*
- `GET /api/v1/admin/dashboard/recent-users` *(Bearer token required)*
- `GET /api/v1/admin/users` *(Bearer token required; server-side search, filters, pagination)*
- `GET /api/v1/admin/users/:id` *(Bearer token required)*
- `PATCH /api/v1/admin/users/:id/status` *(Bearer token required)*

Admin user responses expose only fields currently stored by the backend:
`id`, `fullName`, `email`, `accountType`, `status`, email-verification state,
and `createdAt`. Username, phone, and last-login fields are not present in the
current data model and are therefore not returned. Password recovery email delivery requires a configured SMTP service.

## LightHouse Links API

LightHouse links are stored in MySQL / MariaDB and can be created and maintained
through the authenticated admin API. New links start as drafts; publishing
requires English, Arabic, and German titles and a valid HTTP(S) destination.
Public endpoints only return published links, ordered by display order.

- `GET /api/v1/lighthouse/links?page=1&limit=20`
- `GET /api/v1/lighthouse/links/:id`
- `GET /api/v1/admin/lighthouse/links?page=1&limit=20` *(Bearer token; admin role)*
- `GET /api/v1/admin/lighthouse/links/:id` *(Bearer token; admin role)*
- `POST /api/v1/admin/lighthouse/links` *(Bearer token; admin role; creates a draft)*
- `PATCH /api/v1/admin/lighthouse/links/:id` *(Bearer token; admin role)*
- `PATCH /api/v1/admin/lighthouse/links/:id/publish` *(Bearer token; admin role)*
- `PATCH /api/v1/admin/lighthouse/links/:id/unpublish` *(Bearer token; admin role)*
- `DELETE /api/v1/admin/lighthouse/links/:id` *(Bearer token; admin role)*

The Home API's `lighthouse.links` list uses the same published records. No link
destinations are seeded or hardcoded in the Home response.

Set `CORS_ORIGINS` to a comma-separated list of trusted dashboard origins. The
development defaults allow `http://localhost:5173` and
`http://127.0.0.1:5173`.

## Holy Bible API

The Bible API exposes the verified Arabic Van Dyck (`arb_vdv`), Berean Standard
Bible (`BSB`), and Lutherbibel 1912 (`deu_l12`) editions. The app-facing keys
(`arabic_classic`, `bsb`, and `classic`) are separate from the provider IDs.
Public catalog records contain license evidence and permissions. Bible text and
offline package URLs are served only while the provider reports a verified
public-domain license with commercial use and derivatives allowed; failed or
unknown checks disable content/download access.

Source/license notices checked on 2026-12-09:

- [Arabic Van Dyck](https://ebible.org/arb-vd/copyright.htm)
- [Berean Standard Bible](https://berean.bible/terms.htm)
- [Lutherbibel 1912](https://ebible.org/deu1912/copyright.htm)
- [HelloAO provider catalog](https://bible.helloao.org/api/available_translations.json)

- `GET /api/v1/bible/translations`
- `GET /api/v1/bible/translations/:id/books`
- `GET /api/v1/bible/translations/:id/books/:bookId/chapters/:chapterNumber`
- `GET /api/v1/bible/translations/:id/download`
- `GET /api/v1/admin/bible/translations` *(Bearer token; admin role)*
- `PATCH /api/v1/admin/bible/translations/:id/enabled` *(Bearer token; admin role; body `{ "isEnabled": boolean }`)*
- `POST /api/v1/admin/bible/sync` *(Bearer token; admin role)*
- `GET /api/v1/admin/bible/sync-logs` *(Bearer token; admin role)*

The provider synchronizer validates the book catalog and reported chapter/verse
totals before updating records. Legacy translations without a verified license
record are migrated to deny offline, redistribution, and commercial use by
default.

## Quick Start

### Run the complete project with Docker
Requirements: Docker Desktop with Docker Compose enabled, and a `.env` file.
If needed, copy `.env.example` to `.env` and set independent private values for
`DB_PASSWORD` and `JWT_ACCESS_SECRET`.

```bash
docker compose up --build -d
docker compose ps
docker compose logs -f api
```

The API is available at `http://localhost:3000`, dashboard at `http://localhost:5173`, and Academy at `http://localhost:3001`. Android emulators can use
`http://10.0.2.2:3000`. The database runs in a persistent Docker volume.
Stop the containers with `docker compose down`; this keeps the database data.

### Run the API directly on the host
For local development without a backend container, start only MariaDB and
run the NestJS process on the host:

```bash
docker compose -f docker-compose.yml -f docker-compose.development.yml up -d db
npm ci
npm run migration:run
npm run start:dev
```

### API Documentation
Once running, open:
[http://localhost:3000/api/docs](http://localhost:3000/api/docs)


## Unified Timotheus project

The NestJS backend remains at the repository root. The existing React/Vite admin dashboard lives in `dashboard/`, and the Next.js Academy website lives in `academy-web/`. The Flutter application remains in its own repository and uses the same API.

Install dependencies with `npm ci` and `npm run install:frontends`. Run `npm run start:dev` for the API (port 3000), `npm run dev:dashboard` for the dashboard (port 5173), and `npm run dev:academy` for the public site (port 3001). Set `academy-web/.env.local` from its `.env.example` when the API is hosted elsewhere. The dashboard uses its existing API base URL configuration.

Academy admission requests, approved students, courses, lessons, website draft and published content, and website submissions use the Timotheus MySQL / MariaDB database. Administrators use the existing dashboard's Academy Management section. The existing Timotheus authentication service issues sessions for the website and mobile app.

### Legacy Academy import

Obtain a backup of the previous Academy site's `.data` directory, including `content.json`, `users.json`, `messages.json`, `admin.json` (if present), and `uploads/`. Keep the export private. It contains account credentials in hashed form and may contain sensitive messages and proof of donations.

First validate the export without a database connection:

```sh
npm run academy:import -- /absolute/path/to/.data
```

On an isolated staging MySQL / MariaDB database, initialize the schema and import the reviewed export:

```sh
npm run migration:run
npm run academy:import -- /absolute/path/to/.data --apply
```

The importer uses a transaction and records legacy identifiers to support repeated runs. It preserves existing Timotheus accounts when an email collides and flags those records for identity review because the legacy site did not verify ownership. Newly imported user accounts keep their legacy password verifier until a successful login upgrades it to Argon2. Legacy administrator identities require a role review. Imported website content replaces the untouched default seed, or initializes a missing snapshot. An administrator-edited snapshot is preserved. Legacy event records are mapped to shared events; repeated imports reuse the mapping. Legacy messages and uploaded video files are retained in the shared database. The validation command can be run before the production export is available to staging, and no live database is modified without `--apply`.


## Production deployment on ordinary Hostinger hosting

See the [Hostinger deployment guide](infra/HOSTINGER.md) for hPanel setup, application roots, environment variables, persistent file storage and database migration. The three applications share one MariaDB database through the NestJS API.

## Optional Docker deployment on a VPS

Requirements: Docker Engine with Compose v2, a DNS name for each service, and real credentials for the shared MySQL / MariaDB database and outgoing SMTP mail. Copy `.env.production.example` to `.env.production` locally on the target host. Set the database password and JWT secret to independent random values, API and Academy public URLs, authorized CORS origins, domain names, ACME contact address, and SMTP sender credentials. Previously tracked `.env` values should be rotated before use in production. Never commit the private environment file.

Validate and start the stack with the HTTPS edge:

```sh
docker compose --env-file .env.production -f docker-compose.yml -f docker-compose.production.yml config --quiet
docker compose --env-file .env.production -f docker-compose.yml -f docker-compose.production.yml up -d --build
docker compose --env-file .env.production -f docker-compose.yml -f docker-compose.production.yml ps
```

MariaDB, website and API media, and TLS certificates are persisted in named volumes. The migration service runs the compiled MySQL migrations before the API starts. The API and both frontends have readiness checks. The public reverse proxy terminates HTTPS and forwards requests to their respective services. Point Flutter's API base URL at the public API domain.

On a new database, create the first super administrator via the protected deployment environment. Set `TIMOTHEUS_ADMIN_EMAIL`, `TIMOTHEUS_ADMIN_NAME`, and `TIMOTHEUS_ADMIN_PASSWORD` in the shell environment, then invoke the one-time bootstrap command:

```sh
docker compose --env-file .env.production -f docker-compose.yml -f docker-compose.production.yml run --rm -e TIMOTHEUS_ADMIN_EMAIL -e TIMOTHEUS_ADMIN_NAME -e TIMOTHEUS_ADMIN_PASSWORD api npm run admin:create:prod
```

The command rejects an existing super administrator or a conflicting email. Existing Timotheus installations continue using their current accounts and roles. Password recovery requires a working SMTP service, TLS, and `ACADEMY_PUBLIC_URL`; reset links direct users to the shared Academy account recovery form. Delivery failures are reported in server logs without printing credentials or reset tokens.

### Production data import and cutover

Run the dry-run against the reviewed private export first. On staging, use the same container image, restore a compatible MySQL / MariaDB backup if available, and run the compiled migrations before applying the import. If you have existing PostgreSQL Timotheus records, use the [database transfer procedure](infra/HOSTINGER.md#4-import-previous-content-and-accounts) before importing the Academy snapshot. The following commands assume the export resides in `/absolute/path/to/.data` on the deployment host:

```sh
docker compose --env-file .env.production -f docker-compose.yml -f docker-compose.production.yml run --rm -v /absolute/path/to/.data:/legacy:ro api npm run academy:import:prod -- /legacy
docker compose --env-file .env.production -f docker-compose.yml -f docker-compose.production.yml run --rm -v /absolute/path/to/.data:/legacy:ro api npm run academy:import:prod -- /legacy --apply
```

Review imported accounts in Academy Management before linking verified account collisions. Confirm the imported content, contact/prayer/donation records, and uploaded media with the source export. Back up the live database and media volumes before the production cutover. Stop legacy writes during the final export and import to capture the authoritative latest records. Verify `/health/ready`, the public website, admin login, programs, application approval, protected lessons, and password recovery after the cutover. Keep the previous deployment image and database/media backup available for rollback; database rollback requires restoring the matching backup.

### Verification commands

```sh
npm ci
npm run install:frontends
npm test -- --runInBand
npm --prefix dashboard test
npm run build
npm run build:dashboard
npm run build:academy
npm audit --omit=dev
npm --prefix dashboard audit --omit=dev
npm --prefix academy-web audit --omit=dev
```

CI provisions a disposable MariaDB 11.4 database, migrates it, creates a synthetic administrator, and runs `npm run test:import`, `npm run test:integration` and `npm run test:browser` against loopback-only services. The tests create synthetic records and require `TIMOTHEUS_E2E_DISPOSABLE_DB=true`; never run them against real user data. Playwright can use its installed Chromium or a specified local browser through `PLAYWRIGHT_CHROMIUM_EXECUTABLE`. The SMTP test sink binds only to loopback and captures synthetic recovery email for token verification.
