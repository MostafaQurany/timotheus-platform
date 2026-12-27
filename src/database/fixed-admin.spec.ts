import { DataSource } from 'typeorm';
import { AccountStatus, UserRole } from '../common/enums/roles.enum';
import { PasswordService } from '../modules/authentication/services/password.service';
import { ensureFixedAdmin } from './fixed-admin';

const source = (existing: unknown) => {
  const query = { addSelect: () => query, where: () => query, getOne: async () => existing };
  const repo = { createQueryBuilder: () => query, create: (value: object) => value, save: jest.fn(async (value: object) => ({ id: 'new', ...value })), update: jest.fn() };
  return { repo, dataSource: { getRepository: jest.fn(() => repo) } as unknown as DataSource };
};

describe('ensureFixedAdmin', () => {
  it('touches no account when the server has no password for it', async () => {
    const { dataSource } = source(null);
    await ensureFixedAdmin(dataSource, '');
    expect(dataSource.getRepository).not.toHaveBeenCalled();
  });

  it('reads the password from the server settings', async () => {
    process.env.FIXED_ADMIN_PASSWORD = 'from-the-settings';
    try {
      const { dataSource, repo } = source(null);
      await ensureFixedAdmin(dataSource);
      const saved = repo.save.mock.calls[0][0] as { passwordHash: string };
      expect(await new PasswordService().verifyPassword(saved.passwordHash, 'from-the-settings')).toBe(true);
    } finally {
      delete process.env.FIXED_ADMIN_PASSWORD;
    }
  });

  it('refuses a short password', async () => {
    await expect(ensureFixedAdmin(source(null).dataSource, 'short')).rejects.toThrow('12 characters');
  });

  it('replaces an older password and restores the role and status', async () => {
    const passwords = new PasswordService();
    const { dataSource, repo } = source({ id: 'a', passwordHash: await passwords.hashPassword('older-password-1'), role: UserRole.STUDENT, status: AccountStatus.SUSPENDED });
    await ensureFixedAdmin(dataSource, 'newer-password-2');
    const [id, changes] = repo.update.mock.calls[0];
    expect(id).toBe('a');
    expect(changes).toMatchObject({ role: UserRole.SUPER_ADMIN, status: AccountStatus.ACTIVE });
    expect(await passwords.verifyPassword(changes.passwordHash, 'newer-password-2')).toBe(true);
    expect(await passwords.verifyPassword(changes.passwordHash, 'older-password-1')).toBe(false);
  });
});
