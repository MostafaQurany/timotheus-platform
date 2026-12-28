import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { AccountStatus, UserRole } from '../../../common/enums/roles.enum';
import { PasswordService } from '../../authentication/services/password.service';
import { SessionEntity } from '../entities/session.entity';
import { UserEntity } from '../entities/user.entity';
import { UserPreferencesEntity } from '../entities/user-preferences.entity';
import { UpdateUserPreferencesDto } from '../dto/update-user-preferences.dto';
import { UpdateUserProfileDto } from '../dto/update-user-profile.dto';
import { UserAvatarStorageService } from './user-avatar-storage.service';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(UserPreferencesEntity)
    private readonly preferencesRepository: Repository<UserPreferencesEntity>,
    private readonly avatarStorage: UserAvatarStorageService,
    private readonly passwordService: PasswordService,
  ) {}

  async getMyProfile(userId: string) {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('User profile was not found');
    }

    return this.profileResponse(user);
  }

  async updateMyProfile(userId: string, dto: UpdateUserProfileDto) {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('User profile was not found');
    }

    user.fullName = dto.fullName.trim();
    return this.profileResponse(await this.userRepository.save(user));
  }

  async updateMyAvatar(
    userId: string,
    file: { mimetype: string; buffer: Buffer },
  ) {
    const user = await this.findUser(userId);
    const previousAvatarUrl = user.avatarUrl;
    const avatar = await this.avatarStorage.save(file);
    user.avatarUrl = avatar.imageUrl;

    let updatedUser: UserEntity;
    try {
      updatedUser = await this.userRepository.save(user);
    } catch (error) {
      await this.avatarStorage.remove(avatar.imageUrl);
      throw error;
    }

    if (previousAvatarUrl !== avatar.imageUrl) {
      await this.avatarStorage.remove(previousAvatarUrl);
    }
    return this.profileResponse(updatedUser);
  }

  async removeMyAvatar(userId: string) {
    const user = await this.findUser(userId);
    const previousAvatarUrl = user.avatarUrl;
    if (previousAvatarUrl === null) return this.profileResponse(user);

    user.avatarUrl = null;
    const updatedUser = await this.userRepository.save(user);
    await this.avatarStorage.remove(previousAvatarUrl);
    return this.profileResponse(updatedUser);
  }

  async deactivateMyAccount(userId: string) {
    const user = await this.findUser(userId);
    if ([UserRole.ADMIN, UserRole.SUPER_ADMIN].includes(user.role)) {
      throw new ForbiddenException('Administrators cannot disable their account');
    }

    await this.userRepository.manager.transaction(async (manager) => {
      await manager.update(UserEntity, { id: userId }, {
        status: AccountStatus.DISABLED,
      });
      await manager.update(
        SessionEntity,
        { userId, revokedAt: IsNull() },
        { revokedAt: new Date() },
      );
    });

    return { status: AccountStatus.DISABLED };
  }

  /** Erases the account for good. Everything that references users with ON DELETE CASCADE goes with it. */
  async deleteMyAccount(userId: string, password: string) {
    // The password hash is left out of normal reads of a user.
    const user = await this.userRepository.findOne({
      where: { id: userId },
      select: { id: true, role: true, avatarUrl: true, passwordHash: true },
    });
    if (!user) throw new NotFoundException('User profile was not found');
    if ([UserRole.ADMIN, UserRole.SUPER_ADMIN].includes(user.role)) {
      throw new ForbiddenException('Administrators cannot delete their account');
    }
    if (!(await this.passwordService.verifyPassword(user.passwordHash, password))) {
      throw new BadRequestException('The password is not correct');
    }

    await this.userRepository.manager.transaction(async (manager) => {
      // These tables have no foreign key to users.
      await manager.query(
        `DELETE FROM ai_conversations WHERE user_id = ? OR (channel = 'WHATSAPP' AND external_identifier IN
          (SELECT contact_identifier FROM ai_whatsapp_contacts WHERE linked_user_id = ?))`,
        [userId, userId],
      );
      await manager.query('DELETE FROM ai_whatsapp_contacts WHERE linked_user_id = ?', [userId]);
      await manager.query('DELETE FROM ai_usage_logs WHERE user_id = ?', [userId]);
      // This one would only lose its link to the user and keep the email address.
      await manager.query('DELETE FROM academy_legacy_accounts WHERE user_id = ?', [userId]);
      await manager.delete(UserEntity, { id: userId });
    });

    try {
      await this.avatarStorage.remove(user.avatarUrl ?? null);
    } catch (error) {
      this.logger.error(`The picture of deleted account ${userId} was not removed`, error);
    }
    return { deleted: true };
  }

  async getMyPreferences(userId: string) {
    const preferences = await this.ensureUserPreferences(userId);
    return this.preferencesResponse(preferences);
  }

  async updateMyPreferences(
    userId: string,
    dto: UpdateUserPreferencesDto,
  ) {
    const preferences = await this.ensureUserPreferences(userId);
    preferences.language = dto.language;
    return this.preferencesResponse(
      await this.preferencesRepository.save(preferences),
    );
  }

  private async ensureUserPreferences(userId: string) {
    await this.preferencesRepository.query(
      `INSERT INTO user_preferences (user_id)
       VALUES (?)
       ON DUPLICATE KEY UPDATE user_id=VALUES(user_id)`,
      [userId],
    );

    const preferences = await this.preferencesRepository.findOneBy({ userId });
    if (!preferences) {
      throw new NotFoundException('User preferences were not found');
    }
    return preferences;
  }

  private async findUser(userId: string) {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('User profile was not found');
    }
    return user;
  }

  private profileResponse(user: UserEntity) {
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      status: user.status,
      avatarUrl: user.avatarUrl ?? null,
      emailVerifiedAt: user.emailVerifiedAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  private preferencesResponse(preferences: UserPreferencesEntity) {
    return {
      userId: preferences.userId,
      language: preferences.language,
      createdAt: preferences.createdAt,
      updatedAt: preferences.updatedAt,
    };
  }
}
