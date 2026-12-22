import { EventEmitter } from 'node:events';
import { databaseOptions, utcMysqlDriver, withUtcSessions } from './database-options';

describe('databaseOptions', () => {
  it('uses a driver that pins every pooled connection to UTC', () => {
    const options = databaseOptions({}) as { driver?: unknown; timezone?: string };
    expect(options.timezone).toBe('Z');
    expect(options.driver).toBe(utcMysqlDriver);
    expect(databaseOptions({})).toHaveProperty('dateStrings', ['DATE']);
  });

  it('sets the session time zone before a new connection is used', () => {
    const pool = new EventEmitter();
    const createPool = jest.fn((..._args: unknown[]) => pool);
    const driver = withUtcSessions({ createPool });
    expect(driver.createPool({ host: 'db' })).toBe(pool);
    expect(createPool).toHaveBeenCalledWith({ host: 'db' });

    const connection = { query: jest.fn(), destroy: jest.fn() };
    pool.emit('connection', connection);
    expect(connection.query).toHaveBeenCalledWith("SET time_zone = '+00:00'", expect.any(Function));

    // A connection that could not be switched must not serve requests with shifted dates.
    const callback = connection.query.mock.calls[0][1];
    callback(null);
    expect(connection.destroy).not.toHaveBeenCalled();
    callback(new Error('refused'));
    expect(connection.destroy).toHaveBeenCalled();
  });
});
