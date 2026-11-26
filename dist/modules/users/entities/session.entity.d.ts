import { UserEntity } from './user.entity';
export declare class SessionEntity {
    id: string;
    userId: string;
    user: UserEntity;
    refreshTokenHash: string;
    expiresAt: Date;
    revokedAt: Date | null;
    userAgent: string | null;
    ipAddress: string | null;
    createdAt: Date;
    lastUsedAt: Date;
}
