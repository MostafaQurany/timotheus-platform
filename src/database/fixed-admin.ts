import { DataSource } from 'typeorm';
import { UserEntity } from '../modules/users/entities/user.entity';
import { UserPreferencesEntity } from '../modules/users/entities/user-preferences.entity';
import { UserRole, AccountStatus } from '../common/enums/roles.enum';
import { UserLanguage } from '../common/enums/user-language.enum';
import { PasswordService } from '../modules/authentication/services/password.service';

// The owner asked for one fixed administrator login. While FIXED_ADMIN_PASSWORD is set, every start restores it.
// The password belongs in the server's settings, never in this public repository.
export const FIXED_ADMIN_EMAIL = 'tma@gmail.com';
const FIXED_ADMIN_NAME = 'TMA Admin';

export async function ensureFixedAdmin(dataSource: DataSource, password = process.env.FIXED_ADMIN_PASSWORD) {
  if (!password) return;
  if (password.length < 12) throw new Error('FIXED_ADMIN_PASSWORD needs at least 12 characters.');
  const passwords = new PasswordService();
  const repo = dataSource.getRepository(UserEntity);
  const existing = await repo
    .createQueryBuilder('u')
    .addSelect('u.passwordHash')
    .where('u.email = :email', { email: FIXED_ADMIN_EMAIL })
    .getOne();

  if (!existing) {
    const user = await repo.save(repo.create({
      email: FIXED_ADMIN_EMAIL,
      fullName: FIXED_ADMIN_NAME,
      passwordHash: await passwords.hashPassword(password),
      role: UserRole.SUPER_ADMIN,
      status: AccountStatus.ACTIVE,
    }));
    await dataSource.getRepository(UserPreferencesEntity).save({ userId: user.id, language: UserLanguage.ENGLISH });
    return;
  }

  const passwordOk = await passwords.verifyPassword(existing.passwordHash, password).catch(() => false);
  const changes: Partial<UserEntity> = {};
  if (!passwordOk) changes.passwordHash = await passwords.hashPassword(password);
  if (existing.role !== UserRole.SUPER_ADMIN) changes.role = UserRole.SUPER_ADMIN;
  if (existing.status !== AccountStatus.ACTIVE) changes.status = AccountStatus.ACTIVE;
  if (Object.keys(changes).length) await repo.update(existing.id, changes);
}
