import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { AccountStatus, UserRole } from '../../../common/enums/roles.enum';
import { SessionEntity } from '../../users/entities/session.entity';
import { UserEntity } from '../../users/entities/user.entity';
import { JwtStrategy } from './jwt.strategy';

describe('JwtStrategy', () => {
  const user = Object.assign(new UserEntity(), {
    id: 'user-id',
    email: 'admin@example.com',
    fullName: 'Admin User',
    role: UserRole.ADMIN,
    status: AccountStatus.ACTIVE,
  });
  const payload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    sid: 'session-id',
  };

  function createStrategy(session: Partial<SessionEntity>) {
    const userRepository = {
      findOne: jest.fn().mockResolvedValue(user),
    } as unknown as Repository<UserEntity>;
    const sessionRepository = {
      findOne: jest.fn().mockResolvedValue(session),
    } as unknown as Repository<SessionEntity>;
    const configService = {
      getOrThrow: jest.fn().mockReturnValue('a'.repeat(32)),
    } as unknown as ConfigService;

    return new JwtStrategy(configService, userRepository, sessionRepository);
  }

  it('rejects revoked sessions immediately', async () => {
    const strategy = createStrategy({
      id: payload.sid,
      userId: user.id,
      revokedAt: new Date(),
      expiresAt: new Date(Date.now() + 60_000),
    });

    await expect(strategy.validate(payload)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('returns the session id for a valid active session', async () => {
    const strategy = createStrategy({
      id: payload.sid,
      userId: user.id,
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
    });

    await expect(strategy.validate(payload)).resolves.toMatchObject({
      id: user.id,
      sid: payload.sid,
    });
  });
});
