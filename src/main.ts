import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { AppModule } from './app.module';
import { OutdatedDatabaseFilter } from './common/filters/outdated-database.filter';
import { runStartupMigrations } from './database/startup-migrations';
import { serveWebsite } from './website/website';
import { DataSource } from 'typeorm';
import { ensureFixedAdmin } from './database/fixed-admin';

async function bootstrap() {
  await runStartupMigrations();
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    rawBody: true,
  });
  await ensureFixedAdmin(app.get(DataSource));
  const configService = app.get(ConfigService);

  // One-domain deployment. Mounted before the body parsers so the Academy receives untouched requests.
  if (configService.get<string>('SERVE_WEBSITE') === 'true') {
    // The release keeps both sites inside dist, because the host may publish only that folder.
    const released = existsSync(join(__dirname, 'academy-web'));
    await serveWebsite(app, released ? __dirname : resolve(__dirname, '..'));
  }

  // Keep Nest's raw-body capture for signed webhooks while accepting bounded CMS snapshots and donation images.
  app.useBodyParser('json', { limit: '5mb' });

  app.useGlobalFilters(new OutdatedDatabaseFilter(app.getHttpAdapter()));

  // Global Input Validation & Sanitization
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const allowedOrigins = configService
    .get<string>(
      'CORS_ORIGINS',
      'http://localhost:5173,http://127.0.0.1:5173',
    )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: allowedOrigins,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  app.useStaticAssets(
    resolve(configService.get<string>('UPLOADS_DIR', 'uploads')),
    { prefix: '/uploads/' },
  );

  // Swagger API Documentation
  const config = new DocumentBuilder()
    .setTitle('Timothy Academy (أكاديمية تيموثاوس) API')
    .setDescription('Backend REST APIs for Mobile Application and Admin Dashboard')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = configService.get<number>('PORT') || 3000;

  await app.listen(port);
  console.log(`🚀 Timothy Academy Backend is running on: http://localhost:${port}`);
  console.log(`📚 Swagger API Documentation is available on: http://localhost:${port}/api/docs`);
}

bootstrap().catch(error => { console.error('API startup failed:', error instanceof Error ? error.message : 'Unknown error'); process.exitCode = 1; });
