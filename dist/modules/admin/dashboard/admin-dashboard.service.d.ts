import { Repository } from 'typeorm';
import { AccountStatus } from '../../../common/enums/roles.enum';
import { UserEntity } from '../../users/entities/user.entity';
export declare class AdminDashboardService {
    private readonly userRepository;
    constructor(userRepository: Repository<UserEntity>);
    getOverview(): Promise<{
        totalUsers: number;
        activeUsers: number;
        pendingVerification: number;
        suspendedUsers: number;
    }>;
    getRegistrations(range: number): Promise<{
        range: number;
        registrations: {
            date: string;
            count: number;
        }[];
    }>;
    getRecentUsers(): Promise<{
        id: string;
        fullName: string;
        email: string;
        accountType: import("../../../common/enums/roles.enum").UserRole;
        status: AccountStatus;
        emailVerified: boolean;
        emailVerifiedAt: Date;
        createdAt: Date;
    }[]>;
}
