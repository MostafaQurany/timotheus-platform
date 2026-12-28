import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { UserLanguage } from '../../../common/enums/user-language.enum';
import { AccountStatus, UserRole } from '../../../common/enums/roles.enum';
import { UserPreferencesEntity } from '../entities/user-preferences.entity';
import { UserEntity } from '../entities/user.entity';
import { PasswordService } from '../../authentication/services/password.service';
import { UsersService } from './users.service';
import { UserAvatarStorageService } from './user-avatar-storage.service';

describe('UsersService', () => {
  let service: UsersService;
  let userRepository: {
    findOne: jest.Mock;
    findOneBy: jest.Mock;
    save: jest.Mock;
    manager: { transaction: jest.Mock };
  };
  let preferencesRepository: {
    query: jest.Mock;
    findOneBy: jest.Mock;
    save: jest.Mock;
  };
  let avatarStorage: {
    save: jest.Mock;
    remove: jest.Mock;
  };

  const passwordService = { verifyPassword: jest.fn(async (_hash: string, password: string) => password === 'right') };

  beforeEach(() => {
    userRepository = {
      findOne: jest.fn(),
      findOneBy: jest.fn(),
      save: jest.fn(),
      manager: {
        transaction: jest.fn(async (callback) =>
          callback({ update: jest.fn().mockResolvedValue({ affected: 1 }) }),
        ),
      },
    };
    preferencesRepository = {
      query: jest.fn(),
      findOneBy: jest.fn(),
      save: jest.fn(),
    };
    avatarStorage = {
      save: jest.fn(),
      remove: jest.fn(),
    };
    service = new UsersService(
      userRepository as unknown as Repository<UserEntity>,
      preferencesRepository as unknown as Repository<UserPreferencesEntity>,
      avatarStorage as unknown as UserAvatarStorageService,
      passwordService as unknown as PasswordService,
    );
  });

  it('returns only the authenticated user profile fields', async () => {
    const user = {
      id: 'user-id',
      fullName: 'Timothy Paul',
      email: 'timothy@example.com',
      status: AccountStatus.ACTIVE,
      avatarUrl: null,
      emailVerifiedAt: null,
      createdAt: new Date('2025-01-01T00:00:00.000Z'),
      updatedAt: new Date('2025-01-02T00:00:00.000Z'),
      role: UserRole.ADMIN,
      passwordHash: 'not-returned',
    } as UserEntity;
    userRepository.findOneBy.mockResolvedValue(user);

    await expect(service.getMyProfile('user-id')).resolves.toEqual({
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      status: user.status,
      avatarUrl: user.avatarUrl,
      emailVerifiedAt: user.emailVerifiedAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });
    expect(userRepository.findOneBy).toHaveBeenCalledWith({ id: 'user-id' });
  });

  it('updates only the current user name', async () => {
    const user = {
      id: 'user-id',
      fullName: 'Old Name',
      email: 'timothy@example.com',
      status: AccountStatus.ACTIVE,
      avatarUrl: null,
    } as UserEntity;
    userRepository.findOneBy.mockResolvedValue(user);
    userRepository.save.mockResolvedValue(user);

    await service.updateMyProfile('user-id', { fullName: '  New Name  ' });

    expect(user.fullName).toBe('New Name');
    expect(user.email).toBe('timothy@example.com');
    expect(user.status).toBe(AccountStatus.ACTIVE);
    expect(userRepository.save).toHaveBeenCalledWith(user);
  });

  it('creates default preferences safely and returns the stored language', async () => {
    preferencesRepository.query.mockResolvedValue([]);
    preferencesRepository.findOneBy.mockResolvedValue({
      userId: 'user-id',
      language: UserLanguage.ARABIC,
    } as UserPreferencesEntity);

    await expect(service.getMyPreferences('user-id')).resolves.toEqual({
      userId: 'user-id',
      language: UserLanguage.ARABIC,
      createdAt: undefined,
      updatedAt: undefined,
    });
    expect(preferencesRepository.query).toHaveBeenCalledWith(
      expect.stringContaining('ON DUPLICATE KEY UPDATE user_id=VALUES(user_id)'),
      ['user-id'],
    );
  });

  it('updates the stored language for the current user', async () => {
    const preferences = {
      userId: 'user-id',
      language: UserLanguage.ENGLISH,
    } as UserPreferencesEntity;
    preferencesRepository.query.mockResolvedValue([]);
    preferencesRepository.findOneBy.mockResolvedValue(preferences);
    preferencesRepository.save.mockResolvedValue(preferences);

    await service.updateMyPreferences('user-id', {
      language: UserLanguage.GERMAN,
    });

    expect(preferences.language).toBe(UserLanguage.GERMAN);
    expect(preferencesRepository.save).toHaveBeenCalledWith(preferences);
  });

  it('rejects profile access when the authenticated account no longer exists', async () => {
    userRepository.findOneBy.mockResolvedValue(null);

    await expect(service.getMyProfile('missing-user')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('updates the profile image and removes the previous stored file', async () => {
    const user = {
      id: 'user-id',
      fullName: 'Timothy Paul',
      email: 'timothy@example.com',
      status: AccountStatus.ACTIVE,
      avatarUrl: 'https://api.example.com/uploads/avatars/old.jpg',
    } as UserEntity;
    userRepository.findOneBy.mockResolvedValue(user);
    userRepository.save.mockResolvedValue(user);
    avatarStorage.save.mockResolvedValue({
      imageUrl: 'https://api.example.com/uploads/avatars/new.jpg',
    });

    await expect(
      service.updateMyAvatar('user-id', {
        mimetype: 'image/jpeg',
        buffer: Buffer.from([0xff, 0xd8, 0xff]),
      }),
    ).resolves.toMatchObject({
      avatarUrl: 'https://api.example.com/uploads/avatars/new.jpg',
    });
    expect(avatarStorage.remove).toHaveBeenCalledWith(
      'https://api.example.com/uploads/avatars/old.jpg',
    );
  });

  it('deactivates regular accounts and revokes their active sessions atomically', async () => {
    userRepository.findOneBy.mockResolvedValue({
      id: 'user-id',
      role: UserRole.STUDENT,
      status: AccountStatus.ACTIVE,
    } as UserEntity);
    const update = jest.fn().mockResolvedValue({ affected: 1 });
    userRepository.manager.transaction.mockImplementation((callback) =>
      callback({ update }),
    );

    await expect(service.deactivateMyAccount('user-id')).resolves.toEqual({
      status: AccountStatus.DISABLED,
    });
    expect(userRepository.manager.transaction).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledTimes(2);
    expect(update.mock.calls[0]).toEqual([
      UserEntity,
      { id: 'user-id' },
      { status: AccountStatus.DISABLED },
    ]);
  });

  it('does not allow administrators to deactivate their own account', async () => {
    userRepository.findOneBy.mockResolvedValue({
      id: 'user-id',
      role: UserRole.ADMIN,
      status: AccountStatus.ACTIVE,
    } as UserEntity);

    await expect(
      service.deactivateMyAccount('user-id'),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(userRepository.manager.transaction).not.toHaveBeenCalled();
  });

  describe('permanent deletion', () => {
    const student = { id: 'user-id', role: UserRole.STUDENT, passwordHash: 'hash', avatarUrl: 'https://x.test/uploads/avatars/a.jpg' } as UserEntity;
    let manager: { query: jest.Mock; delete: jest.Mock };

    beforeEach(() => {
      manager = { query: jest.fn(), delete: jest.fn() };
      userRepository.manager.transaction.mockImplementation((callback) => callback(manager));
    });

    it('removes the account, the data without a foreign key and the picture', async () => {
      userRepository.findOne.mockResolvedValue(student);

      await expect(service.deleteMyAccount('user-id', 'right')).resolves.toEqual({ deleted: true });
      expect(userRepository.findOne.mock.calls[0][0].select.passwordHash).toBe(true);
      const statements = manager.query.mock.calls.map(([sql]) => sql).join('\n');
      for (const table of ['ai_conversations', 'ai_whatsapp_contacts', 'ai_usage_logs', 'academy_legacy_accounts']) {
        expect(statements).toContain(`DELETE FROM ${table}`);
      }
      expect(manager.delete).toHaveBeenCalledWith(UserEntity, { id: 'user-id' });
      expect(avatarStorage.remove).toHaveBeenCalledWith(student.avatarUrl);
    });

    it('deletes nothing when the password is wrong or the account is an administrator', async () => {
      userRepository.findOne.mockResolvedValue(student);
      await expect(service.deleteMyAccount('user-id', 'wrong')).rejects.toBeInstanceOf(BadRequestException);
      userRepository.findOne.mockResolvedValue({ ...student, role: UserRole.SUPER_ADMIN });
      await expect(service.deleteMyAccount('user-id', 'right')).rejects.toBeInstanceOf(ForbiddenException);
      expect(userRepository.manager.transaction).not.toHaveBeenCalled();
      expect(avatarStorage.remove).not.toHaveBeenCalled();
    });
  });
});
