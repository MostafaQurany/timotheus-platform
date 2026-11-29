import { AdminRequest } from '../types/admin-request.type';
import { AdminUsersQueryDto } from './dto/admin-users-query.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import { AdminUsersService } from './admin-users.service';
export declare class AdminUsersController {
    private readonly adminUsersService;
    constructor(adminUsersService: AdminUsersService);
    findAll(query: AdminUsersQueryDto): Promise<{
        data: {
            id: string;
            fullName: string;
            email: string;
            accountType: import("../../../common/enums/roles.enum").UserRole;
            status: import("../../../common/enums/roles.enum").AccountStatus;
            emailVerified: boolean;
            emailVerifiedAt: Date;
            createdAt: Date;
        }[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<{
        id: string;
        fullName: string;
        email: string;
        accountType: import("../../../common/enums/roles.enum").UserRole;
        status: import("../../../common/enums/roles.enum").AccountStatus;
        emailVerified: boolean;
        emailVerifiedAt: Date;
        createdAt: Date;
    }>;
    updateStatus(id: string, dto: UpdateUserStatusDto, request: AdminRequest): Promise<{
        id: string;
        fullName: string;
        email: string;
        accountType: import("../../../common/enums/roles.enum").UserRole;
        status: import("../../../common/enums/roles.enum").AccountStatus;
        emailVerified: boolean;
        emailVerifiedAt: Date;
        createdAt: Date;
    }>;
}
