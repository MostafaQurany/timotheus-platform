import { UserEntity } from './user.entity';
export declare class PasswordResetTokenEntity {
    id: string;
    userId: string;
    user: UserEntity;
    tokenHash: string;
    expiresAt: Date;
    usedAt: Date | null;
    createdAt: Date;
}
