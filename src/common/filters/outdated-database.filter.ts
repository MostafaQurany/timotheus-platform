import { ArgumentsHost, Catch, ServiceUnavailableException } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { QueryFailedError } from 'typeorm';

/** MySQL and MariaDB: "no such table" and "unknown column". */
const MISSING_SCHEMA = new Set([1146, 1054]);

/** Says that a migration is missing instead of answering with a bare "Internal server error". */
@Catch(QueryFailedError)
export class OutdatedDatabaseFilter extends BaseExceptionFilter {
  catch(error: QueryFailedError, host: ArgumentsHost) {
    const errno = (error.driverError as { errno?: number } | undefined)?.errno;
    if (!errno || !MISSING_SCHEMA.has(errno)) return super.catch(error, host);
    console.error(`The database is missing the latest changes: ${error.message}`);
    super.catch(new ServiceUnavailableException({
      statusCode: 503,
      error: 'Service Unavailable',
      code: 'DATABASE_UPDATE_REQUIRED',
      message: 'The database is missing the latest changes. Run "npm run migration:run", then restart the API.',
    }), host);
  }
}
