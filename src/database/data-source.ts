import 'dotenv/config';
import { resolve } from 'node:path';
import { DataSource } from 'typeorm';

const entityGlob = resolve(__dirname, '../modules/**/*.entity{.ts,.js}').replace(
  /\\/g,
  '/',
);
const migrationGlob = resolve(__dirname, 'migrations/*{.ts,.js}').replace(
  /\\/g,
  '/',
);

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME ?? 'postgres',
  password: process.env.DB_PASSWORD ?? 'postgres',
  database: process.env.DB_NAME ?? 'timotheus_db',
  entities: [entityGlob],
  migrations: [migrationGlob],
  migrationsTableName: 'typeorm_migrations',
  synchronize: false,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});
