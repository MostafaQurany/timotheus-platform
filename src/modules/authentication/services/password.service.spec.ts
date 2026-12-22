import { pbkdf2Sync, randomBytes } from 'node:crypto';
import { PasswordService } from './password.service';

describe('PasswordService legacy Academy imports', () => {
  const service = new PasswordService();
  it('accepts the exact legacy PBKDF2 format and rejects incorrect passwords', async () => {
    const salt = randomBytes(16).toString('base64');
    const digest = pbkdf2Sync('example-password', salt, 120000, 32, 'sha256').toString('base64');
    const hash = `academy-pbkdf2$120000$${salt}$${digest}`;
    expect(await service.verifyPassword(hash, 'example-password')).toBe(true);
    expect(await service.verifyPassword(hash, 'other-password')).toBe(false);
    expect(await service.verifyPassword('academy-pbkdf2$120000$invalid$invalid', 'example-password')).toBe(false);
  });

  it('continues to verify Timotheus Argon2 hashes', async () => {
    const hash = await service.hashPassword('example-password');
    expect(service.isLegacyAcademyHash(hash)).toBe(false);
    expect(await service.verifyPassword(hash, 'example-password')).toBe(true);
  });
});
