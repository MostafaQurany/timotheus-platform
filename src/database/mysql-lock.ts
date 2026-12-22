import { createHash } from 'node:crypto';
import { DataSource, EntityManager } from 'typeorm';

/** Serialize a database operation, retaining its connection lock through commit. */
export async function withMysqlLock<T>(
  dataSource: DataSource,
  operation: string,
  work: (manager: EntityManager) => Promise<T>,
): Promise<T> {
  const runner = dataSource.createQueryRunner();
  await runner.connect();
  const database = String(dataSource.options.database ?? '');
  const lock = createHash('sha256').update(database + ':' + operation).digest('hex');
  let acquired = false;
  try {
    const [result] = await runner.query('SELECT GET_LOCK(?, 30) AS acquired', [lock]);
    acquired = Number(result.acquired) === 1;
    if (!acquired) throw new Error('Could not acquire database operation lock.');
    await runner.startTransaction();
    try {
      const result = await work(runner.manager);
      await runner.commitTransaction();
      return result;
    } catch (error) {
      if (runner.isTransactionActive) await runner.rollbackTransaction();
      throw error;
    }
  } finally {
    try {
      if (acquired) await runner.query('SELECT RELEASE_LOCK(?)', [lock]);
    } finally {
      await runner.release();
    }
  }
}
