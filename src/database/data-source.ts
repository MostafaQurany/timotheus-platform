import 'dotenv/config';
import { resolve } from 'node:path';
import { DataSource } from 'typeorm';
import { databaseOptions } from './database-options';

const entityGlob = resolve(__dirname, '../modules/**/*.entity{.ts,.js}').replace(
  /\\/g,
  '/',
);
const migrationGlob = resolve(__dirname, 'mysql-migrations/*{.ts,.js}').replace(
  /\\/g,
  '/',
);

export const AppDataSource = new DataSource({
  ...databaseOptions(),
  entities: [entityGlob],
  migrations: [migrationGlob],
  migrationsTableName: 'typeorm_migrations',
});
