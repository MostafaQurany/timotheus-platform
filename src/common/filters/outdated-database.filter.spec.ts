import { BaseExceptionFilter } from '@nestjs/core';
import { QueryFailedError } from 'typeorm';
import { OutdatedDatabaseFilter } from './outdated-database.filter';

describe('OutdatedDatabaseFilter', () => {
  const answer = (errno: number) => {
    const base = jest.spyOn(BaseExceptionFilter.prototype, 'catch').mockImplementation(() => undefined);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const error = new QueryFailedError('SELECT 1', [], Object.assign(new Error('failed'), { errno }));
    new OutdatedDatabaseFilter().catch(error, {} as never);
    return { error, sent: base.mock.calls[0][0] as { getStatus?: () => number; getResponse?: () => unknown } };
  };
  afterEach(() => jest.restoreAllMocks());

  it.each([1146, 1054])('explains a missing migration (%s)', (errno) => {
    const { sent } = answer(errno);
    expect(sent.getStatus?.()).toBe(503);
    expect(sent.getResponse?.()).toMatchObject({ code: 'DATABASE_UPDATE_REQUIRED' });
  });

  it('leaves other database errors alone', () => {
    const { sent, error } = answer(1062);
    expect(sent).toBe(error);
  });
});
