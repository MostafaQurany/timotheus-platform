import type { DataSourceOptions } from 'typeorm';

export function databaseOptions(env: NodeJS.ProcessEnv = process.env): DataSourceOptions {
  const port = Number(env.DB_PORT ?? 3306);
  const poolSize = Number(env.DB_POOL_SIZE ?? 5);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('DB_PORT must be a valid TCP port');
  if (!Number.isInteger(poolSize) || poolSize < 1 || poolSize > 50) throw new Error('DB_POOL_SIZE must be between 1 and 50');
  return {
    // TypeORM's MySQL driver also connects to MariaDB (including Hostinger).
    // Keeping one driver ensures consistent UUID and JSON column mappings.
    type: 'mysql',
    host: env.DB_HOST || '127.0.0.1',
    port,
    username: env.DB_USERNAME || 'root',
    password: env.DB_PASSWORD ?? '',
    database: env.DB_NAME || 'timotheus_db',
    charset: 'utf8mb4',
    timezone: 'Z',
    supportBigNumbers: true,
    bigNumberStrings: false,
    poolSize,
    connectTimeout: 10000,
    synchronize: false,
    migrationsTransactionMode: 'none',
    ssl: env.DB_SSL === 'true' ? { rejectUnauthorized: true, ...(env.DB_SSL_CA ? { ca: env.DB_SSL_CA.replace(/\\n/g, '\n') } : {}) } : undefined,
  };
}
