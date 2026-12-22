# Deploy Timotheus on Hostinger Web or Cloud hosting

This deployment uses three sites in one Hostinger hosting plan and one MariaDB database. The API is the single service that connects to the database. Both browser applications and the existing Flutter app use that API. You do not need Docker, a VPS, or root privileges.

## 1. Prepare your hosting account

- Confirm your plan has room for three websites and supports the **Web App** deployment option. Hostinger supports NestJS, Vite/React, and Next.js; each monorepo app counts toward the plan's website limit. [Supported frameworks and plans](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/), [Monorepo deployment](https://www.hostinger.com/support/how-to-deploy-monorepos-with-npm-yarn-or-pnpm-on-hostinger/).
- Assign the existing Academy domain and two API/admin subdomains. The following examples use `academy.example.invalid`, `api.example.invalid`, and `dashboard.example.invalid`. Substitute your real domains in every environment variable.
- In hPanel, create a **new MySQL database and database user**. Hostinger Web and Cloud plans use MariaDB (MySQL-compatible). Record the complete database name and user, including the Hostinger account prefix, the password, and the host. On the same server, use `127.0.0.1:3306`. [Database connection instructions](https://www.hostinger.com/support/connecting-a-hostinger-mysql-database-to-a-node-js-application/).
- Create these three private writable directories in File Manager or SSH under your account home, e.g. `/home/u123456789/timotheus-data/uploads`, `/home/u123456789/timotheus-data/events`, and `/home/u123456789/timotheus-data/knowledge`. Set the API variables to the exact absolute paths. Hostinger-managed `hbuilds/` and `public_html/` are redeployed, so storing persistent uploads there risks data loss. Use the private directories in your backup routine. [Hostinger deployment filesystem](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/).

## 2. Create each web application

Connect the same private GitHub repository three times through Websites → Add website → Web App. Select the branch containing the integration and Node.js **22 or 24** with npm. The three `package-lock.json` files permit each app to install independently. Select npm explicitly in each application. Select these build settings in hPanel.

| Application | Domain example | Framework | Root directory | Build command | Output directory / entry |
|---|---|---|---|---|---|
| Shared API | `api.example.invalid` | NestJS | `./` | `npm run build` | `dist` / `dist/main.js` |
| Admin dashboard | `dashboard.example.invalid` | Vite / React (frontend) | `dashboard` | `npm run build` | `dist` (static output) |
| Academy public site | `academy.example.invalid` | Next.js | `academy-web` | `npm run build` | Next.js managed output `.next` |

For Next.js, use the framework preset's automatic runtime start. For NestJS, use the compiled `dist/main.js` entry. Hostinger supplies the listening port, so leave `PORT` unset in hPanel unless support asks for a specific value. The API automatically applies pending database migrations with `DB_MIGRATE_ON_START=true`; deployment logs must show successful startup. Vite uses the static preset because it only needs an API endpoint. Hostinger supplies SPA fallback routing for static frontend deployments. Check that refreshing a dashboard deep link works after deployment. [React deployment and route fallback](https://www.hostinger.com/ca/tutorials/?p=145986).

Deploy the API first. In hPanel, add API variables from [`hostinger.backend.env.example`](hostinger.backend.env.example), replacing the database credentials, paths, URLs, and JWT secret. Generate a private random JWT secret using `openssl rand -hex 32` or another cryptographically secure generator. Keep the secret stable across redeployments and rotate any previously exposed credentials. If password recovery is needed, fill SMTP fields with real sender credentials and TLS-capable settings. Use the hosting account's assigned HTTPS domains, enable SSL, and put the exact browser origins in `CORS_ORIGINS` (scheme and hostname without `/api/v1`). Do not commit production secrets to Git.

For the dashboard's build-time variables use:

```dotenv
VITE_API_BASE_URL=https://api.example.invalid/api/v1
VITE_APP_NAME=Friends of Timothy Admin
```

For the Academy's server runtime set:

```dotenv
TIMOTHEUS_API_URL=https://api.example.invalid/api/v1
```

The API database credentials belong exclusively to the API deployment. Rebuild the dashboard when its `VITE_API_BASE_URL` changes because Vite embeds it into the browser bundle. Point the existing Flutter app's API base setting at the same public API. Hostinger supplies HTTPS certificates for the connected domains. [Environment variables in hPanel](https://www.hostinger.com/support/how-to-add-environment-variables-during-node-js-application-deployment/).

## 3. Initialize an administrator

The first administrator is created once, from the command line, after the API has started and applied its migrations. The API itself never creates an administrator from environment variables.

Open the deployed API's working directory in SSH/File Manager terminal, normally `/home/<account>/domains/<api-domain>/hbuilds/current/nodejs`. Use the Node.js version of the deployed app. If hPanel application environment variables are unavailable in the terminal, create a private env file outside web roots, set its permissions to `600`, and use Node's `--env-file` option:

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

Use the staging domain first, then stop legacy writes, back up the source database and media, apply the final reviewed import, and switch the public domains only after the following checks.

- `https://api.<your-domain>/health/ready` returns success.
- Academy site renders successfully in Arabic, English and German and uses the configured API.
- Dashboard can sign in and load shared content, programs, accounts and inbox.
- Approved Academy account can access protected lessons; an unapproved account cannot.
- Test contact/prayer/donation submissions, website draft preview/publishing, media upload and download, reset-mail delivery, and the mobile API base URL using disposable test records.
- Redeploy the API and check that uploaded media is still accessible from the configured private storage paths.

For rollback, restore the pre-cutover database/media backups and previous deployment in a separate recovery procedure. Reverting only code does not restore database changes. If actual hosting resources, request timeout or database storage limits become insufficient for your usage, check the [current plan limits](https://www.hostinger.com/support/hostinger-node-js-limits-for-web-and-cloud-plans/). The API does not require inbound WebSockets or permanently running workers for these flows. SMTP delivery and live domain setup require your actual hosting credentials and DNS configuration.
