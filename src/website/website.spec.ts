import { Body, Controller, Get, Module, Post } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as request from 'supertest';
import { isApiPath, mountWebsite, openInternalApi } from './website';

@Controller('api/v1/echo')
class EchoController {
  @Get() get() { return { from: 'api' }; }
  @Post() post(@Body() body: unknown) { return body; }
}
@Module({ controllers: [EchoController] })
class TestModule {}

describe('website on the API origin', () => {
  let app: NestExpressApplication;
  let dir: string;

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'website-'));
    mkdirSync(join(dir, 'assets'));
    writeFileSync(join(dir, 'index.html'), 'dashboard page');
    writeFileSync(join(dir, 'assets', 'app.js'), 'script');
    app = await NestFactory.create<NestExpressApplication>(TestModule, { logger: false });
    mountWebsite(app, dir, async (req, res) => {
      if (req.url === '/broken') throw new Error('render failed');
      let body = '';
      for await (const chunk of req) body += chunk;
      res.end(`academy ${req.url} ${body}`);
    });
    app.useBodyParser('json', { limit: '5mb' });
    await app.init();
  });
  afterAll(async () => {
    await app.close();
    rmSync(dir, { recursive: true });
  });

  it.each(['/api/v1/users', '/API/v1', '/api/docs', '/api/docs-json', '/health/ready', '/uploads/a.png', '/webhooks/whatsapp'])(
    'keeps %s on the API', (path) => expect(isApiPath(path)).toBe(true));
  it.each(['/', '/api/auth', '/api/health', '/api/v10', '/healthy', '/uploads-old', '/logo.png'])(
    'gives %s to the Academy', (path) => expect(isApiPath(path)).toBe(false));

  it('routes API calls, including JSON bodies and unknown paths', async () => {
    await request(app.getHttpServer()).get('/api/v1/echo').expect(200, { from: 'api' });
    await request(app.getHttpServer()).post('/api/v1/echo').send({ a: 1 }).expect(201, { a: 1 });
    const missing = await request(app.getHttpServer()).get('/api/v1/missing').expect(404);
    expect(missing.body.statusCode).toBe(404);
  });

  it('passes the untouched request to the Academy', async () => {
    const res = await request(app.getHttpServer()).post('/api/auth?x=1').send({ a: 1 }).buffer(true)
      .parse((r, done) => { let t = ''; r.on('data', (c) => (t += c)); r.on('end', () => done(null, t)); });
    expect(res.body).toBe('academy /api/auth?x=1 {"a":1}');
  });

  it('returns 500 when the Academy fails', () =>
    request(app.getHttpServer()).get('/broken').expect(500));

  it.each(['/dashboard', '/dashboard/', '/dashboard/users/12'])('opens the dashboard at %s', async (path) => {
    const res = await request(app.getHttpServer()).get(path).expect(200);
    expect(res.text).toBe('dashboard page');
    expect(res.headers['cache-control']).toBe('no-cache');
  });

  it('serves dashboard assets and does not answer a missing one with the page', async () => {
    const res = await request(app.getHttpServer()).get('/dashboard/assets/app.js').expect(200);
    expect(res.headers['cache-control']).toContain('immutable');
    await request(app.getHttpServer()).get('/dashboard/assets/old.js').expect(404);
  });

  it('reaches the API internally without a listening port', async () => {
    const url = await openInternalApi(app.getHttpServer());
    const res = await fetch(`${url}/echo`, { headers: { connection: 'close' } });
    expect(await res.json()).toEqual({ from: 'api' });
  });
});
