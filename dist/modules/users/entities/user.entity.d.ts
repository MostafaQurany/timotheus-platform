import { UserRole, AccountStatus } from '../../../common/enums/roles.enum';
import { SessionEntity } from './session.entity';
export declare class UserEntity {
    id: string;
    fullName: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    status: AccountStatus;
    emailVerifiedAt: Date | null;
    sessions: SessionEntity[];
    createdAt: Date;
    updatedAt: Date;
}
