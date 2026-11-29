import { AdminDashboardService } from './admin-dashboard.service';
import { RegistrationRangeDto } from './dto/registration-range.dto';
export declare class AdminDashboardController {
    private readonly dashboardService;
    constructor(dashboardService: AdminDashboardService);
    getOverview(): Promise<{
        success: boolean;
        data: {
            totalUsers: number;
            activeUsers: number;
            pendingVerification: number;
            suspendedUsers: number;
        };
    }>;
    getRegistrations(query: RegistrationRangeDto): Promise<{
        success: boolean;
        data: {
            range: number;
            registrations: {
                date: string;
                count: number;
            }[];
        };
    }>;
    getRecentUsers(): Promise<{
        success: boolean;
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
    }>;
}
