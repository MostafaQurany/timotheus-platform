import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule, JwtSignOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UserEntity } from '../users/entities/user.entity';
import { SessionEntity } from '../users/entities/session.entity';
import { PasswordResetTokenEntity } from '../users/entities/password-reset-token.entity';
import { UserPreferencesEntity } from '../users/entities/user-preferences.entity';
import { AuthenticationService } from './services/authentication.service';
import { RecoveryEmailService } from './services/recovery-email.service';
import { PasswordService } from './services/password.service';
import { AuthenticationController } from './controllers/authentication.controller';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      SessionEntity,
      PasswordResetTokenEntity,
      UserPreferencesEntity,
    ]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const secret = config.get<string>('JWT_ACCESS_SECRET');
        if (!secret || secret.length < 32 || /^(?:change_me|replace-with)/i.test(secret)) {
          throw new Error(
            'JWT_ACCESS_SECRET must be configured with at least 32 characters',
          );
        }

        return {
          secret,
          signOptions: {
            expiresIn: config.get<JwtSignOptions['expiresIn']>('JWT_ACCESS_EXPIRES_IN') || '15m',
          },
        };
      },
    }),
  ],
  controllers: [AuthenticationController],
  providers: [
    AuthenticationService,
    PasswordService,
    RecoveryEmailService,
    JwtStrategy,
  ],
  exports: [AuthenticationService, PasswordService],
})
export class AuthenticationModule {}
