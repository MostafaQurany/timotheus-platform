import { AccountStatus, UserRole } from '../../../common/enums/roles.enum';
import { UserEntity } from '../../users/entities/user.entity';
import { toAdminUserResponse } from './admin-user-response';

describe('toAdminUserResponse', () => {
  it('returns only fields supported by the user model and omits secrets', () => {
    const user = Object.assign(new UserEntity(), {
      id: 'user-id',
      fullName: 'Sample User',
      email: 'user@example.com',
      passwordHash: 'must-not-be-exposed',
      role: UserRole.STUDENT,
      status: AccountStatus.ACTIVE,
      emailVerifiedAt: null,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    });

    expect(toAdminUserResponse(user)).toEqual({
      id: 'user-id',
      fullName: 'Sample User',
      email: 'user@example.com',
      accountType: UserRole.STUDENT,
      status: AccountStatus.ACTIVE,
      emailVerified: false,
      emailVerifiedAt: null,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    });
    expect(toAdminUserResponse(user)).not.toHaveProperty('passwordHash');
  });
});
