import { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import type { IncomingMessage, Server, ServerResponse } from 'node:http';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { AddressInfo, createServer } from 'node:net';
import { join } from 'node:path';

type SiteHandler = (req: IncomingMessage, res: ServerResponse) => Promise<void>;
type NextFactory = (options: { dev: boolean; dir: string }) => {
  prepare(): Promise<void>;
  getRequestHandler(): SiteHandler;
};

const API_PATH =
  /^\/(?:api\/v1|api\/docs(?:-json|-yaml)?|health|uploads|webhooks)(?:\/|$)/i;

export const isApiPath = (path: string) => API_PATH.test(path);

/** Serves the dashboard and the Academy next to the API. Call before body parsers are registered. */
export function mountWebsite(
  app: NestExpressApplication,
  dashboardDir: string,
  academy: SiteHandler,
) {
  const index = join(dashboardDir, 'index.html');
  if (!existsSync(index)) throw new Error(`Dashboard build not found: ${index}`);

  app.use('/dashboard', (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });
  app.useStaticAssets(join(dashboardDir, 'assets'), {
    prefix: '/dashboard/assets',
    immutable: true,
    maxAge: '1y',
    fallthrough: false,
  });
  app.useStaticAssets(dashboardDir, {
    prefix: '/dashboard',
    index: false,
    redirect: false,
  });
  app.use('/dashboard', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile('index.html', { root: dashboardDir });
  });

  app.use((req: Request, res: Response, next: NextFunction) => {
    if (isApiPath(req.path)) return next();
    academy(req, res).catch(next);
  });
}

/**
 * Hostinger replaces http.Server.listen() with one managed socket and no TCP port.
 * This loopback listener lets the Academy's server code call the API in the same process.
 */
export async function openInternalApi(server: Server): Promise<string> {
  const listener = createServer((socket) => server.emit('connection', socket));
  await new Promise<void>((resolve, reject) => {
    listener.once('error', reject);
    listener.listen(0, '127.0.0.1', resolve);
  });
  listener.unref();
  server.once('close', () => listener.close());
  return `http://127.0.0.1:${(listener.address() as AddressInfo).port}/api/v1`;
}

export async function serveWebsite(app: NestExpressApplication, root: string) {
  const dir = join(root, 'academy-web');
  // Set before Next starts, so an academy-web/.env file cannot override it.
  process.env.TIMOTHEUS_API_URL = await openInternalApi(app.getHttpServer());
  const next: NextFactory = createRequire(join(dir, 'package.json'))('next');
  const academy = next({ dev: false, dir });
  await academy.prepare();
  mountWebsite(app, join(root, 'dashboard', 'dist'), academy.getRequestHandler());
}
