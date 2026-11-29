import { AccountStatus, UserRole } from '../../../../common/enums/roles.enum';
export declare class AdminUsersQueryDto {
    page: number;
    limit: number;
    search?: string;
    status?: AccountStatus;
    accountType?: UserRole;
    emailVerified?: 'true' | 'false';
    registeredFrom?: string;
    registeredTo?: string;
}
