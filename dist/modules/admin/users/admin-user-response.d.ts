import { UserEntity } from '../../users/entities/user.entity';
export declare function toAdminUserResponse(user: UserEntity): {
    id: string;
    fullName: string;
    email: string;
    accountType: import("../../../common/enums/roles.enum").UserRole;
    status: import("../../../common/enums/roles.enum").AccountStatus;
    emailVerified: boolean;
    emailVerifiedAt: Date;
    createdAt: Date;
};
