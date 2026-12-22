import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan, IsNull } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserEntity } from '../../users/entities/user.entity';
import { SessionEntity } from '../../users/entities/session.entity';
import { PasswordResetTokenEntity } from '../../users/entities/password-reset-token.entity';
import { UserPreferencesEntity } from '../../users/entities/user-preferences.entity';
import { RecoveryEmailService } from './recovery-email.service';
import { PasswordService } from './password.service';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { ForgotPasswordDto } from '../dto/forgot-password.dto';
import { ResetPasswordDto } from '../dto/reset-password.dto';
import { AccountStatus, UserRole } from '../../../common/enums/roles.enum';
import { UserLanguage } from '../../../common/enums/user-language.enum';

@Injectable()
export class AuthenticationService {
  private readonly logger = new Logger(AuthenticationService.name);
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(SessionEntity)
    private readonly sessionRepository: Repository<SessionEntity>,
    @InjectRepository(PasswordResetTokenEntity)
    private readonly passwordResetRepository: Repository<PasswordResetTokenEntity>,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly recoveryEmail: RecoveryEmailService,
  ) {}

  /**
   * Register a new user account.
   */
  async register(dto: RegisterDto, ipAddress?: string, userAgent?: string) {
    const normalizedEmail = dto.email.trim().toLowerCase();

    const existingUser = await this.userRepository.findOne({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      throw new ConflictException('An account with this email address already exists');
    }

    const passwordHash = await this.passwordService.hashPassword(dto.password);

    const user = this.userRepository.create({
      fullName: dto.fullName.trim(),
      email: normalizedEmail,
      passwordHash,
      role: UserRole.STUDENT,
      status: AccountStatus.ACTIVE,
    });

    const savedUser = await this.userRepository.manager.transaction(
      async (manager) => {
        const createdUser = await manager.save(UserEntity, user);
        await manager.save(UserPreferencesEntity, {
          userId: createdUser.id,
          language: dto.preferredLanguage ?? UserLanguage.ENGLISH,
        });
        return createdUser;
      },
    );

    // Issue initial authenticated session
    return this.createSession(savedUser, ipAddress, userAgent);
  }

  /**
   * Log in an existing user.
   */
  async login(
    dto: LoginDto,
    ipAddress?: string,
    userAgent?: string,
    allowedRoles?: readonly UserRole[],
  ) {
    const normalizedEmail = dto.email.trim().toLowerCase();

    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email: normalizedEmail })
      .getOne();

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isMatch = await this.passwordService.verifyPassword(
      user.passwordHash,
      dto.password,
    );

    if (!isMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (user.status !== AccountStatus.ACTIVE) {
      throw new UnauthorizedException(`Account is ${user.status}`);
    }

    if (this.passwordService.isLegacyAcademyHash(user.passwordHash)) {
      const passwordHash = await this.passwordService.hashPassword(dto.password);
      await this.userRepository.update(
        { id: user.id, passwordHash: user.passwordHash },
        { passwordHash },
      );
    }

    return this.createSession(user, ipAddress, userAgent);
  }

  /**
   * Rotate Refresh Token and return new tokens.
   */
  async refreshTokens(
    dto: RefreshTokenDto,
    ipAddress?: string,
    userAgent?: string,
    allowedRoles?: readonly UserRole[],
  ) {
    const tokenHash = this.passwordService.hashToken(dto.refreshToken);

    const session = await this.sessionRepository.findOne({
      where: {
        refreshTokenHash: tokenHash,
        expiresAt: MoreThan(new Date()),
      },
      relations: { user:true },
    });

    if (!session || session.revokedAt) {
      throw new UnauthorizedException('Refresh token is invalid or expired');
    }

    // Revoke old session (Rotation principle)
    session.revokedAt = new Date();
    await this.sessionRepository.save(session);

    if (session.user.status !== AccountStatus.ACTIVE) {
      throw new UnauthorizedException('Account is no longer active');
    }

    if (allowedRoles && !allowedRoles.includes(session.user.role)) {
      throw new UnauthorizedException('Refresh token is invalid or expired');
    }

    return this.createSession(session.user, ipAddress, userAgent);
  }

  /**
   * Revoke session on logout.
   */
  async logout(userId: string, sessionId?: string) {
    if (sessionId) {
      await this.sessionRepository.update(
        { id: sessionId, userId },
        { revokedAt: new Date() },
      );
    } else {
      await this.sessionRepository.update(
        { userId, revokedAt: IsNull() },
        { revokedAt: new Date() },
      );
    }

    return { success: true, message: 'Logged out successfully' };
  }

  /**
   * Handle forgot password request.
   */
  async forgotPassword(
    dto: ForgotPasswordDto,
    allowedRoles?: readonly UserRole[],
  ) {
    this.recoveryEmail.assertConfigured();
    const user = await this.userRepository.findOne({ where: { email: dto.email.trim().toLowerCase() } });
    if (user && user.status === AccountStatus.ACTIVE && (!allowedRoles || allowedRoles.includes(user.role))) {
      const recent = await this.passwordResetRepository.findOneBy({ userId: user.id, createdAt: MoreThan(new Date(Date.now() - 60_000)) });
      if (!recent) {
        const rawToken = this.passwordService.generateSecureToken(32);
        const minutes = Number(this.configService.get('PASSWORD_RESET_EXPIRES_IN_MINUTES') || 60);
        const record = await this.passwordResetRepository.save(this.passwordResetRepository.create({ userId: user.id, tokenHash:this.passwordService.hashToken(rawToken), expiresAt:new Date(Date.now()+minutes*60_000) }));
        try { await this.recoveryEmail.send(user.email, rawToken, minutes); }
        catch { await this.passwordResetRepository.delete(record.id); this.logger.error('Password recovery delivery failed'); }
      }
    }
    return { success:true, message:'If an eligible account exists, the recovery request has been accepted.' };
  }

  /**
   * Reset user password using token.
   */
  async resetPassword(dto: ResetPasswordDto, allowedRoles?: readonly UserRole[]) {
    const tokenHash = this.passwordService.hashToken(dto.token);
    const initial = await this.passwordResetRepository.findOneBy({tokenHash,expiresAt:MoreThan(new Date()),usedAt:IsNull()});
    if (!initial) throw new BadRequestException('Reset token is invalid or has expired');
    const newHash = await this.passwordService.hashPassword(dto.newPassword);
    await this.userRepository.manager.transaction(async manager => {
      const user = await manager.findOne(UserEntity,{where:{id:initial.userId},lock:{mode:'pessimistic_write'}});
      const reset = await manager.findOne(PasswordResetTokenEntity,{where:{tokenHash,expiresAt:MoreThan(new Date()),usedAt:IsNull()},lock:{mode:'pessimistic_write'}});
      if (!user||user.status!==AccountStatus.ACTIVE||!reset||(allowedRoles&&!allowedRoles.includes(user.role))) throw new BadRequestException('Reset token is invalid or has expired');
      const now=new Date();
      await manager.update(UserEntity,user.id,{passwordHash:newHash,emailVerifiedAt:user.emailVerifiedAt??now});
      await manager.update(PasswordResetTokenEntity,{userId:user.id,usedAt:IsNull()},{usedAt:now});
      await manager.update(SessionEntity,{userId:user.id,revokedAt:IsNull()},{revokedAt:now});
    });
    return {success:true,message:'Password has been reset successfully. Please log in with your new password.'};
  }

  /**
   * Helper to create session and tokens.
   */
  private async createSession(user: UserEntity, ipAddress?: string, userAgent?: string) {
    const rawRefreshToken = this.passwordService.generateSecureToken(40);
    const refreshTokenHash = this.passwordService.hashToken(rawRefreshToken);

    const refreshDays = Number(
      this.configService.get('JWT_REFRESH_EXPIRES_IN_DAYS') || 30,
    );
    const expiresAt = new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000);

    const session = this.sessionRepository.create({
      userId: user.id,
      refreshTokenHash,
      expiresAt,
      ipAddress: ipAddress || null,
      userAgent: userAgent || null,
    });

    const savedSession = await this.sessionRepository.save(session);

    const accessToken = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
      sid: savedSession.id,
    });

    return {
      success: true,
      data: {
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          status: user.status,
        },
        tokens: {
          accessToken,
          refreshToken: rawRefreshToken,
          tokenType: 'Bearer',
          expiresIn: this.configService.get('JWT_ACCESS_EXPIRES_IN') || '15m',
        },
      },
    };
  }
}
