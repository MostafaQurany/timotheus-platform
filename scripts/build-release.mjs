// Builds the three applications and packs one ready-to-run ZIP for Hostinger (see infra/HOSTINGER.md).
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
// Optional top folder inside the ZIP, matching a "Root directory" already fixed in hPanel.
const folder = process.argv[2] ?? '';
if (!/^[\w-]*$/.test(folder)) throw new Error('The folder name may contain only letters, digits, - and _.');
const staging = join(root, 'release', 'app');
const out = join(staging, folder);
// Both sites live inside dist, because the host may publish only the output directory.
const sites = join(out, 'dist');
const zip = join(root, 'release', 'timotheus-hostinger.zip');
const run = (command, args, cwd = root, env = {}) =>
  execFileSync(command, args, { cwd, stdio: 'inherit', env: { ...process.env, ...env } });
const json = (path) => JSON.parse(readFileSync(path, 'utf8'));

run('npm', ['run', 'build']);
// The dashboard shares the API's origin. A local dashboard/.env must not leak into the release.
run('npm', ['--prefix', 'dashboard', 'run', 'build', '--', '--base=/dashboard/'], root, {
  VITE_API_BASE_URL: '/api/v1', VITE_APP_NAME: 'Friends of Timothy Admin',
});
run('npm', ['run', 'build:academy'], root, { NODE_ENV: 'production' });

rmSync(staging, { recursive: true, force: true });
rmSync(zip, { force: true });
mkdirSync(join(sites, 'academy-web', '.next'), { recursive: true });
cpSync(join(root, 'dist'), join(out, 'dist'), { recursive: true });
cpSync(join(root, 'dashboard', 'dist'), join(sites, 'dashboard', 'dist'), { recursive: true });
for (const name of ['public', 'next.config.mjs', 'package.json'])
  cpSync(join(root, 'academy-web', name), join(sites, 'academy-web', name), { recursive: true });
for (const name of readdirSync(join(root, 'academy-web', '.next')))
  if (!['cache', 'dev', 'standalone', 'trace', 'trace-build'].includes(name))
    cpSync(join(root, 'academy-web', '.next', name), join(sites, 'academy-web', '.next', name), { recursive: true });

// "main.js" works as the entry file whether the host reads it from the root or from dist.
writeFileSync(join(out, 'main.js'), "require('./dist/main.js');\n");

// One install on the server: API packages plus the exact Next/React versions used for this build.
const api = json(join(root, 'package.json'));
const academy = json(join(root, 'academy-web', 'package.json'));
const pinned = Object.fromEntries(Object.keys(academy.dependencies).map((name) =>
  [name, json(join(root, 'academy-web', 'node_modules', name, 'package.json')).version]));
writeFileSync(join(out, 'package.json'), JSON.stringify({
  name: 'timotheus-platform', version: api.version, private: true, main: 'dist/main.js',
  engines: { node: '>=22' },
  scripts: {
    // Everything is already compiled; this only confirms the upload is complete.
    build: 'node -e "for(const f of [\'dist/main.js\',\'dist/dashboard/dist/index.html\',\'dist/academy-web/.next/BUILD_ID\'])fs.accessSync(f)"',
    start: 'node dist/main.js',
  },
  dependencies: { ...api.dependencies, ...pinned },
}, null, 2) + '\n');
cpSync(join(root, 'package-lock.json'), join(out, 'package-lock.json'));
run('npm', ['install', '--package-lock-only', '--omit=dev', '--no-audit', '--no-fund'], out);

const leaked = readdirSync(out, { recursive: true }).filter((path) => /(^|\/)(\.env($|\.)|\.data($|\/))/.test(path));
if (leaked.length) throw new Error(`Private files must not be released: ${leaked.join(', ')}`);
run('zip', ['-qr', zip, folder || '.'], staging);
console.log(`Release ready: ${zip}`);
