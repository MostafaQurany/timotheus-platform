# Timotheus Platform — Handoff (2026-12-22)

## ملخص بالعربي
- المشروع ده بقى مشروع واحد: الـ Backend (NestJS) في الجذر، والداشبورد في `dashboard/`، وموقع الأكاديمية في `academy-web/`.
- قاعدة بيانات واحدة (MySQL/MariaDB) وBackend واحد للتلاتة، ومعاهم تطبيق Flutter.
- اتحوّل المشروع من PostgreSQL لـ MySQL عشان يشتغل على خطة Hostinger العادية.
- **الخطوة الجاية:** نشيل بقايا PostgreSQL، ونختبر على MariaDB حقيقية في Docker، ونشغّل اختبارات E2E، وبعدها نجهّز الرفع على Hostinger.
- **محتاجين من صاحب المشروع:** صورة لخطة Hostinger (لازم تكون Business أو Cloud عشان Node.js يشتغل)، وملفات بيانات الأكاديمية القديمة (`.data`).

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
- `npx tsc --noEmit` is clean. `npx jest` passes **14 suites / 46 tests**. Both frontends built successfully in an earlier session.

### Not done / unverified (the next agent starts here)
1. **The schema and queries have never run on a real MariaDB.** Hostinger uses MariaDB, not MySQL 8.
2. Postgres leftovers:
   - `src/database/migrations/` holds the old Postgres migrations. They're dead but still get compiled into `dist`.
   - `pg` is still a dependency in `package.json`.
   - `scripts/test-academy-import.mjs` still uses `pg.Client`.
   - The header comment in `scripts/test-academy-e2e.mjs` still says PostgreSQL.
   - `infra/HOSTINGER.md` §4 and `README.md` refer to `npm run database:transfer` and `SOURCE_POSTGRES_*`. **That tool doesn't exist and isn't needed** (empty DB). Remove those sections.
3. The integration, import, and browser test scripts haven't been run against MySQL/MariaDB.
4. The Hostinger plan type isn't confirmed yet.

## 4. Remaining plan

1. **Remove the Postgres leftovers** listed above:
   - Delete `src/database/migrations/`.
   - Remove `pg` and any `@types/pg`, then run `npm install` to refresh the lockfile.
   - Port `test-academy-import.mjs` to `mysql2/promise`.
   - Fix the docs.
2. **Test on real MariaDB.** Run it in Docker (`mariadb:11.4`, and `10.11` if possible) with throwaway credentials:
   ```sh
   docker run --rm -d --name tma-mariadb -p 3307:3306 \
     -e MARIADB_ROOT_PASSWORD=devroot -e MARIADB_DATABASE=timotheus_db mariadb:11.4
   ```
   Then `npm run build`, and start the API with `DB_PORT=3307 DB_PASSWORD=devroot DB_MIGRATE_ON_START=true`. Restart once to confirm migrations are idempotent. Watch for:
   - JSON `DEFAULT ('...')` and `longtext DEFAULT ('')` expression defaults.
   - Index length limits on utf8mb4.
   - CHECK constraints.
   - JSON columns and `JSON_OBJECT` results coming back as **strings** on MariaDB. Check the parse helpers in both Academy controllers and the TypeORM json columns in the events, programs and open-heavens modules.

   Every fix must stay compatible with MySQL 8 as well.
3. **End-to-end checks against that database:**
   - `npm run admin:create` with synthetic credentials.
   - `npm run test:integration`
   - `npm run test:import` (synthetic `.data`)
   - `npm run test:browser`
   - `npm run build:dashboard`
   - `npm run build:academy`
   - `GET /health/ready`
4. **Deploy readiness:**
   - Re-check `infra/HOSTINGER.md` and the env template against the env vars actually read in `src/main.ts` and `src/app.module.ts`.
   - Confirm the plan supports **3 Node.js/web apps**: API (NestJS, root, `dist/main.js`), dashboard (Vite static, `dashboard/dist`), and Academy (Next.js, `academy-web`).
   - If the plan is Premium or Single (no Node.js), report that to the owner with the options: upgrade to Business or Cloud, or use a VPS.
5. Run the verification again, then commit.

## 5. Open items that need the owner
- A screenshot or name of the **Hostinger plan**. Node.js web apps are only available on **Business / Cloud**.
- The **legacy Academy `.data` export** (`content.json`, `users.json`, `messages.json`, `uploads/`). It isn't available yet. The importer ships tested on synthetic data, and the owner runs it after deploy (see `infra/HOSTINGER.md` §4).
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
