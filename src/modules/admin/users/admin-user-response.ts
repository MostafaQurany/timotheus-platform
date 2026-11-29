import { UserEntity } from '../../users/entities/user.entity';

export function toAdminUserResponse(user: UserEntity) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    accountType: user.role,
    status: user.status,
    emailVerified: user.emailVerifiedAt !== null,
    emailVerifiedAt: user.emailVerifiedAt,
    createdAt: user.createdAt,
  };
}
