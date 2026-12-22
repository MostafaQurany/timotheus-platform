import { DataSource } from 'typeorm';
import { AppDataSource } from './data-source';
import { withMysqlLock } from './mysql-lock';
import { UserEntity } from '../modules/users/entities/user.entity';
import { UserPreferencesEntity } from '../modules/users/entities/user-preferences.entity';
import { UserRole, AccountStatus } from '../common/enums/roles.enum';
import { UserLanguage } from '../common/enums/user-language.enum';
import { PasswordService } from '../modules/authentication/services/password.service';

export async function createSuperAdmin(
  dataSource: DataSource,
  emailInput: string | undefined,
  nameInput: string | undefined,
  password: string | undefined,
) {
  const email = emailInput?.trim().toLowerCase();
  const name = nameInput?.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name || name.length > 150 || !password || password.length < 12) {
    throw new Error('Set TIMOTHEUS_ADMIN_EMAIL, TIMOTHEUS_ADMIN_NAME, and TIMOTHEUS_ADMIN_PASSWORD (minimum 12 characters).');
  }
  await withMysqlLock(dataSource, 'initial-super-admin', async manager => {
    if (await manager.findOneBy(UserEntity, { role: UserRole.SUPER_ADMIN })) throw new Error('A super administrator already exists. Use existing administration credentials.');
    if (await manager.findOneBy(UserEntity, { email })) throw new Error('The email is already registered. Review the existing account before granting privileges.');
    const passwordHash = await new PasswordService().hashPassword(password);
    const user = await manager.save(UserEntity, manager.create(UserEntity, { email, fullName:name, passwordHash, role:UserRole.SUPER_ADMIN,status:AccountStatus.ACTIVE }));
    await manager.save(UserPreferencesEntity,{userId:user.id,language:UserLanguage.ENGLISH});
  });
}

async function main() {
  await AppDataSource.initialize();
  try {
    await createSuperAdmin(
      AppDataSource,
      process.env.TIMOTHEUS_ADMIN_EMAIL,
      process.env.TIMOTHEUS_ADMIN_NAME,
      process.env.TIMOTHEUS_ADMIN_PASSWORD,
    );
    console.log('Initial super administrator created.');
  } finally { await AppDataSource.destroy(); }
}

if (require.main === module) {
  main().catch(error=>{console.error(error instanceof Error ? error.message : 'Administrator creation failed');process.exitCode=1;});
}
