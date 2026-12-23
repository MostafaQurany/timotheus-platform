import { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response as ExpressResponse } from 'express';
import { request } from 'node:http';
import type { IncomingMessage, Server, ServerResponse } from 'node:http';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import type { Socket } from 'node:net';
import { join } from 'node:path';
import { duplexPair, Readable } from 'node:stream';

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

  app.use('/dashboard', (_req: Request, res: ExpressResponse, next: NextFunction) => {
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
  app.use('/dashboard', (_req: Request, res: ExpressResponse) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile('index.html', { root: dashboardDir });
  });

  app.use((req: Request, res: ExpressResponse, next: NextFunction) => {
    if (isApiPath(req.path)) return next();
    academy(req, res).catch(next);
  });
}

/**
 * Calls the API in memory. Hostinger allows one managed HTTP socket and refuses loopback
 * connections to the application's own ports, so the Academy cannot use the network here.
 */
export function inProcessFetch(server: Server) {
  return async (path: string, init: RequestInit = {}): Promise<Response> => {
    const call = new globalThis.Request(new URL(path, 'http://localhost'), init);
    const body = call.body ? Buffer.from(await call.arrayBuffer()) : undefined;
    const url = new URL(call.url);
    const [client, connection] = duplexPair();

    return new Promise((resolve, reject) => {
      const outgoing = request({
        createConnection: () => client as Socket,
        method: call.method,
        path: url.pathname + url.search,
        signal: call.signal,
        headers: {
          ...Object.fromEntries(call.headers),
          connection: 'close',
          ...(body && { 'content-length': body.length }),
        },
      });
      outgoing.once('error', reject);
      outgoing.once('response', (incoming) => {
        const headers = new Headers();
        for (const [name, value] of Object.entries(incoming.headers))
          for (const item of [value].flat()) headers.append(name, item);
        const empty = call.method === 'HEAD' || [204, 205, 304].includes(incoming.statusCode);
        if (empty) incoming.resume();
        resolve(new Response(
          empty ? null : (Readable.toWeb(incoming) as ReadableStream<Uint8Array>),
          { status: incoming.statusCode, headers },
        ));
      });
      server.emit('connection', connection);
      outgoing.end(body);
    });
  };
}

export async function serveWebsite(app: NestExpressApplication, root: string) {
  const dir = join(root, 'academy-web');
  // Read by academy-web/app/api/_shared/timotheus.ts.
  Object.assign(globalThis, { timotheusFetch: inProcessFetch(app.getHttpServer()) });
  const next: NextFactory = createRequire(join(dir, 'package.json'))('next');
  const academy = next({ dev: false, dir });
  await academy.prepare();
  mountWebsite(app, join(root, 'dashboard', 'dist'), academy.getRequestHandler());
}
