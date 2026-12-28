# Timotheus Platform — Handoff (2026-12-23)

## ملخص بالعربي
- المشروع كله في مكان واحد: الـ API (NestJS) في الجذر، والداشبورد في `dashboard/`، وموقع الأكاديمية في `academy-web/`. تطبيق Flutter في مشروع منفصل.
- **شغال على الإنترنت** على `https://tma-academy.eu` كتطبيق Node واحد: الموقع على `/`، والداشبورد على `/dashboard`، والـ API على `/api/v1`.
- صور الموقع ومعظم نصوصه بتتعدل من الداشبورد، والتغيير بيظهر للزوار بعد **نشر على الموقع**.
- **الرفع على GitHub مابيحدّثش الموقع.** لازم تبني ملف ZIP وترفعه من hPanel (القسم 5).
- **الفاضل:** القسم 4. **التشغيل على جهازك:** القسم 6.

---

## 0. Start here

1. Ask Mostafa for the access you need (table below). None of it is in this repository.
2. Run the project locally (section 6).
3. Read the decisions (section 2), then pick up the remaining work (section 4).

| Access | Needed for |
|---|---|
| Collaborator on the private GitHub repository | Code and CI |
| hPanel access to `tma-academy.eu` | Uploading releases, environment variables, database |
| SSH to the hosting account, with your own key | Reading server logs, running the admin and import commands |
| Your own dashboard account | Editing content on the live site |
| The Flutter repository | Mobile app work |

The hosting account belongs to someone else and **also hosts other websites**. Touch only the `tma-academy.eu` folder and `~/timotheus-data`.

Working rules agreed with Mostafa:
- Never commit secrets or `.env` files, and never test with production credentials.
- Ask before changing the decisions in section 2.
- Show test or build output before saying something works.
- Keep the SQL compatible with both MariaDB and MySQL 8.
- Test the importer with synthetic data. The real export holds personal data and stays outside Git.
- Update sections 3 and 4 of this file when a milestone is finished.

## 1. Goal / spec

One monorepo, one shared API, one shared database:

```
timotheus-platform/ (this repo)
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

### What works
- Live on `https://tma-academy.eu` since 2026-12-23. Since 2026-12-27 it runs the code of commit `e92cbd2`, with every migration up to `1798500000000` applied.
- **Release of 2026-12-27:** a ZIP of the source code had been uploaded and stopped the whole site. The proper release was placed by SSH as a new folder in `hbuilds/versions`, and `hbuilds/current` was switched to it. hPanel still keeps the wrong upload in `hbuilds/last-source`, so do not press Redeploy there; upload a new release ZIP instead. Backup of the database and uploads: `~/timotheus-data/backup-2026-12-27` on the server.
- **Fixed administrator:** the password is no longer in the code (`FIXED_ADMIN_PASSWORD`, see `infra/HOSTINGER.md`). The one that was in the public repository no longer works on the live site.
- The old Academy content, 3 messages and 2 events are imported. The old site had no user accounts.
- **Website:** Arabic, English and German; articles, devotionals, events, programs, contact, prayer requests and donation proofs; registration and application to the Academy.
- **Dashboard:** users, admissions, students, courses and lessons, events, LightHouse links, Open Heavens, the AI assistant screens, the website editor and the inbox. It opens in Arabic.
- **Two dashboards in one (built 2026-12-24):** `/dashboard` opens on a choice between Application (`/dashboard/app`) and Website (`/dashboard/website`), each with its own menu (`dashboard/src/app/areas.ts`). Users, admissions and courses are shared data and appear in both. Articles, devotionals and Open Heavens texts are edited only in the website dashboard, because the Flutter app does not read them.
- **Website dashboard, one page per section (built 2026-12-24):** the menu opens the header video, About us, the study program, articles, the daily devotional, Open Heavens, events, contact and donations directly (`/dashboard/website/content/<part>`), plus one page with every picture. The texts of the events, articles, contact, prayer and donation pages, the study card descriptions and any number of study methods and bank accounts are now edited there. Events, contact and donations can be hidden like articles.
- **Website events have their own table (2026-12-24, migration `1798400000000`):** `academy_website_events`, edited through `/api/v1/admin/academy/website/events` (`website-events.controller.ts`). The migration copies the events the website showed, with the same ids. The app keeps `events`; `visible_on_website` on that table no longer does anything. Both are tables of the one shared database.
- **Devotionals by date (2026-12-24):** `devotionals` in the website content. The API shows the newest one whose day has come (German time) as `dailyDevotional` and never sends later ones to visitors (`devotional-of-the-day.ts`).
- **App home video (built 2026-12-24):** Application → Promo video (`dashboard/src/features/home-promo`, taken from the separate `friends-of-timothy-admin` dashboard). It saves to `home_featured_video` through `/api/v1/admin/home/featured-video`, and the app gets it as `featuredVideo` in `GET /api/v1/home` (`null` when the card is switched off). The newer Flutter branch `feature/notifications-module` reads the card from `GET /api/v1/home/featured-video?lang=`, which this API also serves; the app's `main` branch still shows a fixed picture.
- **Adding and editing in the application dashboard (fixed 2026-12-24):** uploaded pictures are accepted on `localhost`, event drafts can be saved without dates or a cover, prayer schedules and meetings send their time zone, Open Heavens items can be edited, and failed saves show the server's reason. Unpublished event pictures stay private; the dashboard previews them through `GET /api/v1/admin/events/media/:filename`.
- **Error messages (2026-12-24):** `dashboard/src/i18n/api-errors.ts` turns every API failure into a reason in the dashboard's language (API stopped, API older than the dashboard, missing migration, the refused field). A missing table or column now answers 503 with `DATABASE_UPDATE_REQUIRED` (`src/common/filters/outdated-database.filter.ts`). When you add a new API refusal, add its text there.
- **Course management (built 2026-12-24):** Academy → Courses (`courses-panel.tsx`, `course-editor.tsx`): search, filters, status totals, pages, cover picture, required-field messages, publish/unpublish and permanent delete with confirmation (a published course must be unpublished first), and lessons that can be ordered, published, edited and deleted. Academy → Programs edits the names and descriptions of the three fixed programs and where they appear. Courses created before the migration show no dates, because none were recorded.
- **App notifications (built 2026-12-24):** Application → Notifications writes a draft in three languages and sends it to every app user (`src/modules/notifications`). The Flutter branch `feature/notifications-module` reads it from `GET /api/v1/notifications`. It is a list inside the app, not push messages, and people see only what was sent after they registered.
- These need migrations up to `1798500000000`; run `npm run migration:run` locally, and keep `DB_MIGRATE_ON_START=true` on the live site.
- **Account deletion (2026-12-28):** `POST /api/v1/users/me/delete` with `{ "password": "…" }` erases the signed-in account and everything linked to it. A wrong password answers 400, an administrator 403. Apple and Google require it; the Flutter app still needs its "Delete account" button. When you add a table that holds user data, give it a foreign key with `ON DELETE CASCADE` or delete from it in `deleteMyAccount`. Website form messages are not linked to accounts and stay.
- **Privacy, terms and support pages (2026-12-28):** `/privacy`, `/terms` and `/support` (`?lang=ar|en|de`, account deletion at `/support#delete-account`). The texts are in `academy-web/src/legal-texts.ts`; update them and their date when data handling changes, and before the AI assistant is switched on. The owner approved them, but no lawyer has checked them and the legal name and address of the responsible body are still missing.
- CI passes on `main`: unit tests, builds, import, the API checks, browser flows, the website editor and the Docker images.

### Not finished or not verified
1. **Editing and publishing on the live dashboard have not been tried.** They pass locally. The live check covered pages, media, the running version, access control and server logs from outside.
2. **SMTP is not configured or tested**, so password recovery by email does not work yet.
3. **Registration on the live site** and **the Flutter app against this API** have not been tested.
4. The two old events were imported without a start date, because the old site had no full date for them.
5. AI answers and WhatsApp are not connected to a provider. They are off by default.
6. The page layout, small system words (such as "Sending" and error messages) and the registration and course pages of the website are in the code, not in the dashboard. The contact page has no message form.
7. From the application dashboard specification, these have no backend and were not built: Books, App settings, the audit log, push or scheduled notifications, and creating new programs (the program types are fixed in the database and the app).
8. The Flutter lesson screen shows the title, description and text only. It does not show the lesson's video or attachments, although the API sends them.

## 4. Remaining plan

1. On the live dashboard open Website → Header video and picture, choose "show the whole picture", publish, and check the home page.
2. Confirm with Mostafa that `JWT_ACCESS_SECRET` was rotated in hPanel after launch. If not, rotate it and restart the application. Everyone has to sign in again.
3. Set the SMTP variables in hPanel, then test password recovery and registration on the live site.
4. Set the dates of the two old events in the website dashboard → Events.
5. Point the Flutter app to `https://tma-academy.eu/api/v1` and test sign-in, admission, courses and lessons. Merge its `feature/notifications-module` branch so the home video and notifications appear, and show lesson videos and attachments.

## 5. Releasing to the live site

**Pushing to GitHub does not update the site.** To release:

```sh
npm ci && npm run install:frontends
npm run release -- temo-accmey     # writes release/timotheus-hostinger.zip
```

Upload the ZIP under Deployments for `tma-academy.eu` in hPanel and keep the existing settings and variables. The folder name `temo-accmey` must match the fixed root directory in hPanel. Content, uploads and the database stay; new migrations run on startup. Then check `/health/ready`, the three languages and `/dashboard`. Setup details are in `infra/HOSTINGER.md`.

Things that are easy to break:
- Hostinger publishes only `dist/`, `package.json` and `node_modules/`, and starts `dist/main.js`. Importing code from outside `src/` into the API moves the build output to `dist/src/` and the site stops starting.
- The host refuses loopback connections, so the website calls the API in memory through `globalThis.timotheusFetch` (`src/website/website.ts`, `academy-web/app/api/_shared/timotheus.ts`). Do not replace it with an HTTP call to localhost.
- Uploads live in `~/timotheus-data`, outside the deployment folders, which every release replaces.
- Hostinger shows automated browsers a bot check. Look at the live pages in a normal browser.

Logs are in `hbuilds/current/nodejs/console.log` and `stderr.log` inside the domain folder. "lsnode: no request in 300 seconds, exit" is the host putting an idle application to sleep, not a crash.

Backups of the old site: on the server in `~/timotheus-data/legacy-backup-2026-12-22` and `legacy-before-cutover-2026-12-23`, and on Mostafa's machine.

## 6. Running locally

You need Node 22, Docker, and free ports 3000, 3001, 3306 and 5173.

```sh
git clone https://github.com/MostafaQurany/timotheus-platform.git
cd timotheus-platform
npm ci && npm run install:frontends
cp .env.example .env
cp dashboard/.env.example dashboard/.env
cp academy-web/.env.example academy-web/.env
```

In `.env`, set `DB_PASSWORD` and `JWT_ACCESS_SECRET` (at least 32 characters) to local throwaway values. Then:

```sh
docker compose -f docker-compose.yml -f docker-compose.development.yml up -d --wait db
npm run migration:run
TIMOTHEUS_ADMIN_EMAIL=admin@example.invalid TIMOTHEUS_ADMIN_NAME="Local Admin" TIMOTHEUS_ADMIN_PASSWORD="choose-12-or-more" npm run admin:create
```

Run each of these in its own terminal:

```sh
npm run start:dev        # applies new migrations, then API: http://localhost:3000 (Swagger at /api/docs)
npm run dev:dashboard    # Dashboard: http://localhost:5173
npm run dev:academy      # Website: http://localhost:3001
```

Fast checks: `npx jest`, `npm --prefix dashboard test` and `npx tsc --noEmit`. The full tests (`test:import`, `test:integration`, `test:browser`, `test:editor`) write data, so use a disposable database. `.github/workflows/ci.yml` has their exact order and environment.

## 7. Where things are

| Task | Start in |
|---|---|
| Website editor: parts and fields | `dashboard/src/features/academy/website-parts.ts` |
| Website editor: screen | `dashboard/src/features/academy/pages/website-manager.tsx`, `website-fields.tsx` |
| Default website pictures and text | `academy-web/src/site-defaults.ts` and `src/database/seeds/academy-default-content.ts` (keep both equal; a unit test checks) |
| Public website | `academy-web/src/App.tsx`, `academy-web/src/components/` |
| Website content API, inbox, files | `src/modules/academy/website/academy-website.controller.ts` |
| Website events; devotional of the day | `website-events.controller.ts`, `devotional-of-the-day.ts` in the same folder; screen in `dashboard/src/features/academy/pages/website-events.tsx` |
| Admissions, students, courses, lessons | `src/modules/academy/academy-learning.controller.ts` |
| One-domain serving | `src/website/website.ts`; design in `docs/superpowers/specs/2026-12-23-single-domain-design.md` |
| Database changes | Add a migration in `src/database/mysql-migrations/`; no other folder is loaded |
| Release package | `scripts/build-release.mjs` |

## 8. Technical history
- The monorepo has been consolidated. `dashboard/` and `academy-web/` are imported.
- The API uses the `mysql` TypeORM driver (`src/database/database-options.ts`). It uses `utf8mb4` and `timezone: 'Z'`.
- The MySQL schema is a baseline migration plus one small migration per later change. The baseline is `src/database/mysql-migrations/1797942000000-mysql-timotheus-baseline.ts`. `src/database/data-source.ts` loads migrations **only** from that folder.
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

- One-domain release (2026-12-23): `src/website/website.ts` (enabled by `SERVE_WEBSITE=true`) and `npm run release`. Design: `docs/superpowers/specs/2026-12-23-single-domain-design.md`. The extracted ZIP was installed and run on Node 22 with MariaDB 11.4, behind a local stand-in for Hostinger's launcher: `test:import`, `test:integration` (64 checks) and `test:browser` passed on one origin. Unit tests are now **17 suites / 74 tests**.
- Live on `tma-academy.eu` since 2026-12-23: the API is called in memory because the host refuses loopback connections, the administrator exists and the old content is imported.
- Website editor (live since 2026-12-23): the dashboard edits the website by page part, with picture previews, direct upload and one Publish button. New content sections `siteImages` and `siteText` hold the pictures and interface copy that used to be fixed in the code; `heroVideo.posterFit` shows the whole main picture. Their defaults live in `academy-web/src/site-defaults.ts` and `src/database/seeds/academy-default-content.ts`, and a unit test keeps them equal. No migration is needed. Form labels, error messages and the page layout remain in code.
- Fixed in the same release: a sent prayer request showed an error to the visitor; Academy tables overflowed phones; course screens were English-only and hid some failures. The dashboard now opens in Arabic by default.
- Home page header (2026-12-24): the introduction picture and video fill the full screen width at 16:9, without the text panel; the headline stays only as a hidden page title. The menu no longer has a Courses link; courses open from the study program section. The unused texts (`siteText` `intro`, `applyButton`, `exploreButton`, and the hero subtitle) stay in the stored content but are not offered in the dashboard.
- `npm run test:editor` changes every picture and text through the dashboard and checks the public pages; it runs in CI. On the final ZIP (Node 22, MariaDB 11.4, Hostinger stand-in) it passed with `test:import`, `test:integration` (64 checks) and `test:browser`. Unit tests: **18 suites / 76 tests**, dashboard 24.
