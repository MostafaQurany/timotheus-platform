# Timotheus Platform — Handoff (2026-12-23)

## ملخص بالعربي
- المشروع ده بقى مشروع واحد: الـ Backend (NestJS) في الجذر، والداشبورد في `dashboard/`، وموقع الأكاديمية في `academy-web/`.
- قاعدة بيانات واحدة (MySQL/MariaDB) وBackend واحد للتلاتة، ومعاهم تطبيق Flutter.
- اتحوّل المشروع من PostgreSQL لـ MySQL عشان يشتغل على خطة Hostinger العادية.
- اتشالت بقايا PostgreSQL، واتجرّب المشروع بنجاح على MariaDB 11.4 و10.11 وMySQL 8.
- التلاتة بيترفعوا كتطبيق واحد على `tma-academy.eu`: الأكاديمية على `/`، والداشبورد على `/dashboard`، والـ API على `/api/v1`.
- **الخطوة الجاية:** تجربة ملف الـ ZIP على عنوان مؤقت في Hostinger.
- بيانات الأكاديمية القديمة (`.data`) اتاخد منها نسخة احتياطية، واستيرادها اتجرّب محليًا بنجاح.

---

## 1. Goal / spec

One monorepo, one shared API, one shared database:

```
timotheus_backend/ (this repo)
├── src/           NestJS API (shared by all clients)
├── dashboard/     Vite + React admin dashboard (imported from friends-of-timothy-admin)
├── academy-web/   Next.js public Academy website (imported from temo-accmey-m, redesigned)
├── infra/         Hostinger deploy guide + env template
├── scripts/       Integration / import / browser test scripts
└── docs/          This handoff
```

- **Shared database:** one MySQL/MariaDB database. Only the API talks to it.
- **Shared accounts:** Academy visitors use the same Timotheus user accounts, auth, and profile.
- **Centralized admin:** everything about the Academy is managed from the Timotheus dashboard. That covers website pages, navigation and settings; programs, courses and lessons; admissions and students; articles, devotionals and events; prayer requests and contact messages; donation proofs; media; and translations. The Academy site's old admin panel is replaced.
- **Academy website:** redesigned in the Timotheus visual identity (navy + gold + logo). Multilingual: AR / EN / DE. Its main goal is to introduce the Academy and its programs and then lead visitors to apply.
- **Flutter mobile app:** stays a **separate repo**. It must keep working against the same API, including its existing admission, course and lesson flows.

## 2. Decisions taken with the owner

| Topic | Decision |
|---|---|
| Integration | Academy becomes a first-class Timotheus feature (backend + dashboard) |
| Website | Replace with a new design that follows the Timotheus identity |
| Accounts | Shared Timotheus accounts |
| Admin | Centralized in the existing dashboard |
| Scope | All existing Academy capabilities (articles, devotionals, prayer, events, programs, contacts, donation proofs) |
| Roles | Reuse existing admin roles |
| Course access | After admission approval, students can access **all published courses** |
| Donations | Manual proof review |
| Legacy Academy data | Migrate all of it (importer: `src/database/import-academy.ts`) |
| Database engine | **MySQL/MariaDB**, so it runs on the ordinary Hostinger plan (its databases are MariaDB) |
| Existing Postgres data | **None to migrate**. Start with an empty database, so no Postgres→MySQL transfer tool is needed |
| Domain | **One domain, no subdomains** (2026-12-23): `tma-academy.eu` with `/`, `/dashboard` and `/api/v1`, as one Node application |
| Repo layout | Backend stays at the root; frontends live in subfolders; the original projects are kept as backups |

## 3. Current state

### Done
- The monorepo has been consolidated. `dashboard/` and `academy-web/` are imported.
- The API uses the `mysql` TypeORM driver (`src/database/database-options.ts`). It uses `utf8mb4` and `timezone: 'Z'`.
- The MySQL schema is a single baseline migration in `src/database/mysql-migrations/1797942000000-mysql-timotheus-baseline.ts`. `src/database/data-source.ts` loads migrations **only** from that folder.
- Startup migrations run with `DB_MIGRATE_ON_START=true` and are serialized by a `GET_LOCK` (`src/database/startup-migrations.ts`).
- Academy module:
  - `src/modules/academy/academy-learning.controller.ts`: admissions, students, courses, lessons.
  - `src/modules/academy/website/academy-website.controller.ts`: site content draft/publish/preview, inbox, legacy media, file uploads.
  - The raw SQL is already MySQL-style (`?` params, `UUID()`, `ON DUPLICATE KEY`, `JSON_OBJECT`). JSON values that arrive as strings get `JSON.parse`d, which covers MariaDB.
- Other pieces in place: a health module (`/health/ready`), a super-admin bootstrap (`src/database/create-super-admin.ts`), a recovery-email service, and legacy Academy PBKDF2 password compatibility (hashes are upgraded on login).
- Hostinger guide `infra/HOSTINGER.md` and env template `infra/hostinger.backend.env.example`.
- PostgreSQL leftovers are gone: the old migrations, `pg`, and the transfer-tool docs.
- Verified on 2026-12-22 from empty databases on **MariaDB 11.4, MariaDB 10.11 and MySQL 8.0**: baseline migration, no-op restart, `admin:create`, `test:import`, `test:integration`, `/health/ready`, plus an ad-hoc probe of the modules the integration test skips. `test:browser` passed on MariaDB 11.4. The API also passed `test:integration` on Node 22.
- `npx tsc --noEmit` is clean, `npx jest` passes **15 suites / 48 tests**, dashboard tests pass (17), and all three apps build.
- Bugs found and fixed during that run:
  - DB-side timestamps (`NOW()`, `CURRENT_TIMESTAMP`) used the server's time zone while Node read them as UTC. Every pooled connection is now pinned to UTC in `src/database/database-options.ts`.
  - `DATE` columns (prayer meeting dates) moved back a day when Node ran west of UTC. They are now read as strings.
  - `GET /api/v1/admin/ai/whatsapp/status` always returned 500 (`findOne` without `where`).
- `TIMOTHEUS_ADMIN_BOOTSTRAP` was documented but never implemented. The docs now use the `create-super-admin` command.

- One-domain release (2026-12-23): `src/website/website.ts` (enabled by `SERVE_WEBSITE=true`) and `npm run release`. Design: `docs/superpowers/specs/2026-12-23-single-domain-design.md`. The extracted ZIP was installed and run on Node 22 with MariaDB 11.4, behind a local stand-in for Hostinger's launcher: `test:import`, `test:integration` (64 checks) and `test:browser` passed on one origin. Unit tests are now **17 suites / 72 tests**.

### Not done / unverified
1. Nothing has been deployed to Hostinger yet.
2. The importer has been run on the real old-site export **locally only** (2026-12-22): content, 3 messages, 2 events and 11 embedded images/videos. The old site has no `users.json`, so there are no accounts to migrate. Neither legacy event has a full date, so both are imported without `start_at`.
3. Real SMTP delivery, live domains, and the Flutter app against this API have not been tested.
4. The ZIP has not been tried on Hostinger itself. Confirm there that its deployment keeps the `dashboard/` and `academy-web/` folders beside `dist/`.

## 4. Remaining plan

1. The old Academy site was backed up on 2026-12-22, on the server in `~/timotheus-data/legacy-backup-2026-12-22` and on the owner's machine outside Git. Its live data sits inside `hbuilds/`, so **every redeploy starts from another copy of `.data`**. Take a fresh copy just before cutover.
2. Run `npm run release` and deploy the ZIP to a temporary Hostinger address by following `infra/HOSTINGER.md`.
3. Create the administrator (`infra/HOSTINGER.md` §3), then import the reviewed `.data` export (§4).
4. Run the live checks in `infra/HOSTINGER.md` §5, then deploy to `tma-academy.eu`.

To repeat the local verification, see `.github/workflows/ci.yml` for the full sequence and environment.

## 5. Open items that need the owner
- ~~Hostinger plan~~: confirmed as **Business Web Hosting**, which supports Node.js web apps.
- The legacy Academy `.data` export is now available. Uploads are embedded in `content.json` as base64 (40 MB); the importer extracts them to stored files.
- Real secrets (JWT secret, SMTP, DB credentials) are set only in hPanel and never committed. **Rotate any credentials that were in the old `.env`**, which existed in earlier git history.

## 6. Running locally on a new machine

```sh
git clone https://github.com/MostafaQurany/timotheus-platform.git
cd timotheus-platform
npm ci
npm run install:frontends
cp .env.example .env          # then point DB_* at your local MariaDB/MySQL
# start MariaDB (see the docker command above), then:
npm run start:dev             # API (runs migrations if DB_MIGRATE_ON_START=true)
npm run dev:dashboard         # dashboard (set dashboard/.env from dashboard/.env.example)
npm run dev:academy           # academy site on :3001 (academy-web/.env from its example)
npx jest                      # unit tests
```

Other useful scripts: `migration:run`, `admin:create`, `academy:import <path-to-.data> [--apply]`, `test:integration`, `test:import`, `test:browser`.

## 7. Backups
The original projects are still on the old laptop: `/Volumes/External/projects/temo-accmey-m` (the Academy site) and `/Volumes/External/projects/friends-of-timothy-admin` (the dashboard). Both are already imported into this repo, so nothing else is needed from them.
