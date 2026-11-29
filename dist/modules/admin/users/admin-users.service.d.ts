import { Repository } from 'typeorm';
import { AccountStatus, UserRole } from '../../../common/enums/roles.enum';
import { SessionEntity } from '../../users/entities/session.entity';
import { UserEntity } from '../../users/entities/user.entity';
import { AdminUsersQueryDto } from './dto/admin-users-query.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
type AdminActor = {
    id: string;
    role: UserRole;
};
export declare class AdminUsersService {
    private readonly userRepository;
    private readonly sessionRepository;
    constructor(userRepository: Repository<UserEntity>, sessionRepository: Repository<SessionEntity>);
    findAll(query: AdminUsersQueryDto): Promise<{
        data: {
            id: string;
            fullName: string;
            email: string;
            accountType: UserRole;
            status: AccountStatus;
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
        accountType: UserRole;
        status: AccountStatus;
        emailVerified: boolean;
        emailVerifiedAt: Date;
        createdAt: Date;
    }>;
    updateStatus(id: string, dto: UpdateUserStatusDto, actor: AdminActor): Promise<{
        id: string;
        fullName: string;
        email: string;
        accountType: UserRole;
        status: AccountStatus;
        emailVerified: boolean;
        emailVerifiedAt: Date;
        createdAt: Date;
    }>;
}
export {};
