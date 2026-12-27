# Deploy Timotheus on Hostinger Web or Cloud hosting

The Academy, the dashboard and the API run as **one Node.js application on one domain**, with one MariaDB database. You do not need Docker, a VPS, root privileges or subdomains.

| Address | Opens |
|---|---|
| `https://tma-academy.eu/` | Academy website |
| `https://tma-academy.eu/dashboard` | Admin dashboard |
| `https://tma-academy.eu/api/v1` | API, also used by the Flutter app |

## 1. Prepare the hosting account

- In hPanel, create a **new MySQL database and user**. Record the full names, including the account prefix. The host is `127.0.0.1:3306`.
- Create three private directories under the account home: `timotheus-data/uploads`, `timotheus-data/events` and `timotheus-data/knowledge`. Never store uploads in `hbuilds/` or `public_html/`; each deployment replaces them.

## 2. Build and deploy

On a development machine, after `npm ci` and `npm run install:frontends`:

```sh
npm run release
```

This creates `release/timotheus-hostinger.zip`. It contains compiled code only, with no secrets or data. The server installs the runtime packages and does not compile the applications.

If hPanel shows a fixed **Root directory** from an earlier upload, pack the ZIP inside the same folder name, for example `npm run release -- temo-accmey`.

Try it first as a **new** website on a temporary Hostinger address. Do not select `tma-academy.eu` until cutover. In Websites → Add website → Web App, upload the ZIP and set:

| Setting | Value |
|---|---|
| Framework | NestJS |
| Node.js | 22 or 24 |
| Package manager | npm |
| Root directory | `./`, or the existing fixed folder name (see below) |
| Build command | `npm run build` |
| Output directory | `dist` |
| Entry file | `main.js` |

Before deploying, add the variables from [`hostinger.backend.env.example`](hostinger.backend.env.example). `SERVE_WEBSITE=true` is what enables the website and dashboard. During the trial, use the temporary address in `PUBLIC_API_URL`, `ACADEMY_PUBLIC_URL` and `CORS_ORIGINS`. Generate the JWT secret with `openssl rand -hex 32`, keep it stable, and never commit it. Leave `PORT` unset. Migrations run on startup with `DB_MIGRATE_ON_START=true`.

If the site does not start, check that the deployed `hbuilds/current/nodejs` folder contains `main.js`, `dashboard/` and `academy-web/` (either directly or inside `dist/`), then read `console.log` there.

Upload only `release/timotheus-hostinger.zip`. A ZIP of the source code (for example the one GitHub offers) builds without an error, but it has no website or dashboard, and the whole site stops with `Cannot find module 'next'`.

`FIXED_ADMIN_PASSWORD` (optional, 12+ characters) is the password of the `tma@gmail.com` super administrator. While it is set, every start restores that login. Keep it in hPanel only: the repository is public.

## 3. Initialize an administrator

The first administrator is created once, from the command line, after the API has started and applied its migrations. The API itself never creates an administrator from environment variables.

Open the deployed API's working directory in SSH/File Manager terminal, normally `/home/<account>/domains/<domain>/hbuilds/current/nodejs`. Use the Node.js version of the deployed app. If hPanel application environment variables are unavailable in the terminal, create a private env file outside web roots, set its permissions to `600`, and use Node's `--env-file` option:

```sh
node --env-file=/home/<account>/timotheus-data/private.env dist/database/create-super-admin.js
```

The private env file needs the same `DB_*` settings as the API plus `TIMOTHEUS_ADMIN_EMAIL`, `TIMOTHEUS_ADMIN_NAME`, and `TIMOTHEUS_ADMIN_PASSWORD` (at least 12 characters). The command refuses to run if a super administrator already exists. Verify the administrator can sign in, then remove the three `TIMOTHEUS_ADMIN_*` values from the file. Do not add them to the API's hPanel environment.

## 4. Import previous content and accounts

The installation starts with an empty Timotheus database. The only data to import is the old Academy `.data` export (`content.json`, `users.json`, `messages.json`, `uploads/`). Create the administrator first (section 3), because imported events need an owner. Keep the original export until the import has been reviewed.

Upload the legacy Academy data folder to your private account storage, outside both public web roots and deployment directories. Run these commands from the deployed API working directory using the same API env file:

```sh
node --env-file=/home/<account>/timotheus-data/private.env dist/database/import-academy.js /home/<account>/timotheus-data/legacy/.data
node --env-file=/home/<account>/timotheus-data/private.env dist/database/import-academy.js /home/<account>/timotheus-data/legacy/.data --apply
```

Images and videos embedded in `content.json` are extracted to `EVENTS_UPLOADS_DIR` and linked through `PUBLIC_API_URL`, so the env file must contain both with the API's final values, along with `UPLOADS_DIR` and `ACADEMY_PUBLIC_URL`. The first invocation validates the export. Run the second after reviewing it. Legacy email collisions are flagged for administrator review. Legacy accounts retain login compatibility and upgrade their password hashing after successful login. Check the imported content and assets against the export. Keep actual export and database data private.

## 5. Validate the live setup before cutover

Use the temporary address first, then stop legacy writes, back up the source database and media, apply the final reviewed import, and switch the public domains only after the following checks.

- `https://<your-domain>/health/ready` returns success.
- Academy site renders successfully in Arabic, English and German and uses the configured API.
- `/dashboard` survives a refresh on an inner page, can sign in, and can load shared content, programs, accounts and inbox.
- Approved Academy account can access protected lessons; an unapproved account cannot.
- Test contact/prayer/donation submissions, website draft preview/publishing, media upload and download, reset-mail delivery, and the mobile API base URL using disposable test records.
- Redeploy the API and check that uploaded media is still accessible from the configured private storage paths.

At cutover, set the three URL variables to `https://tma-academy.eu` (add `https://www.tma-academy.eu` to `CORS_ORIGINS`) and run the final import with those values, because imported media links contain `PUBLIC_API_URL`.

For rollback, restore the pre-cutover database/media backups and previous deployment in a separate recovery procedure. Reverting only code does not restore database changes. If actual hosting resources, request timeout or database storage limits become insufficient for your usage, check the [current plan limits](https://www.hostinger.com/support/hostinger-node-js-limits-for-web-and-cloud-plans/). The API does not require inbound WebSockets or permanently running workers for these flows. SMTP delivery and live domain setup require your actual hosting credentials and DNS configuration.
