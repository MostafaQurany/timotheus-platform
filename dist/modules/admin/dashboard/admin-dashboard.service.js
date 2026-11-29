"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminDashboardService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const roles_enum_1 = require("../../../common/enums/roles.enum");
const user_entity_1 = require("../../users/entities/user.entity");
const admin_user_response_1 = require("../users/admin-user-response");
let AdminDashboardService = class AdminDashboardService {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }
    async getOverview() {
        const [totalUsers, activeUsers, pendingVerification, suspendedUsers] = await Promise.all([
            this.userRepository.count(),
            this.userRepository.count({
                where: { status: roles_enum_1.AccountStatus.ACTIVE },
            }),
            this.userRepository.count({
                where: { status: roles_enum_1.AccountStatus.PENDING_VERIFICATION },
            }),
            this.userRepository.count({
                where: { status: roles_enum_1.AccountStatus.SUSPENDED },
            }),
        ]);
        return {
            totalUsers,
            activeUsers,
            pendingVerification,
            suspendedUsers,
        };
    }
    async getRegistrations(range) {
        const today = new Date();
        const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
        start.setUTCDate(start.getUTCDate() - range + 1);
        const end = new Date(start);
        end.setUTCDate(end.getUTCDate() + range);
        const rows = await this.userRepository
            .createQueryBuilder('user')
            .select('DATE(user.createdAt)', 'date')
            .addSelect('COUNT(user.id)', 'count')
            .where('user.createdAt >= :start', { start })
            .andWhere('user.createdAt < :end', { end })
            .groupBy('DATE(user.createdAt)')
            .orderBy('date', 'ASC')
            .getRawMany();
        const countsByDate = new Map(rows.map((row) => [
            row.date instanceof Date
                ? row.date.toISOString().slice(0, 10)
                : String(row.date).slice(0, 10),
            Number(row.count),
        ]));
        const registrations = Array.from({ length: range }, (_, index) => {
            const date = new Date(start);
            date.setUTCDate(start.getUTCDate() + index);
            const dateKey = date.toISOString().slice(0, 10);
            return { date: dateKey, count: countsByDate.get(dateKey) ?? 0 };
        });
        return { range, registrations };
    }
    async getRecentUsers() {
        const users = await this.userRepository.find({
            order: { createdAt: 'DESC', id: 'ASC' },
            take: 5,
        });
        return users.map(admin_user_response_1.toAdminUserResponse);
    }
};
exports.AdminDashboardService = AdminDashboardService;
exports.AdminDashboardService = AdminDashboardService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.UserEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], AdminDashboardService);
//# sourceMappingURL=admin-dashboard.service.js.map