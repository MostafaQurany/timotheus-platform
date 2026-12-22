import { createHash } from 'node:crypto';
import { AppDataSource } from './data-source';

/** Hostinger starts the compiled API directly; serialize schema setup across workers. */
export async function runStartupMigrations() {
  if (process.env.DB_MIGRATE_ON_START !== 'true') return;
  await AppDataSource.initialize();
  const runner = AppDataSource.createQueryRunner();
  const lock = `tma:migrate:${createHash('sha256').update(process.env.DB_NAME || 'timotheus_db').digest('hex').slice(0, 40)}`;
  let acquired = false;
  try {
    await runner.connect();
    const [row] = await runner.query('SELECT GET_LOCK(?, 60) AS acquired', [lock]);
    acquired = Number(row?.acquired) === 1;
    if (!acquired) throw new Error('Could not acquire the database migration lock');
    await AppDataSource.runMigrations({ transaction: 'none' });
  } finally {
    if (acquired) await runner.query('SELECT RELEASE_LOCK(?)', [lock]).catch(() => undefined);
    await runner.release().catch(() => undefined);
    await AppDataSource.destroy();
  }
}
