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
exports.AdminUsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const roles_enum_1 = require("../../../common/enums/roles.enum");
const session_entity_1 = require("../../users/entities/session.entity");
const user_entity_1 = require("../../users/entities/user.entity");
const admin_user_response_1 = require("./admin-user-response");
let AdminUsersService = class AdminUsersService {
    constructor(userRepository, sessionRepository) {
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
    }
    async findAll(query) {
        if (query.registeredFrom &&
            query.registeredTo &&
            new Date(query.registeredFrom) > new Date(query.registeredTo)) {
            throw new common_1.BadRequestException('registeredFrom must be earlier than registeredTo');
        }
        const queryBuilder = this.userRepository.createQueryBuilder('user');
        if (query.search?.trim()) {
            queryBuilder.andWhere('(user.fullName ILIKE :search OR user.email ILIKE :search)', { search: `%${query.search.trim()}%` });
        }
        if (query.status) {
            queryBuilder.andWhere('user.status = :status', {
                status: query.status,
            });
        }
        if (query.accountType) {
            queryBuilder.andWhere('user.role = :accountType', {
                accountType: query.accountType,
            });
        }
        if (query.emailVerified === 'true') {
            queryBuilder.andWhere('user.emailVerifiedAt IS NOT NULL');
        }
        else if (query.emailVerified === 'false') {
            queryBuilder.andWhere('user.emailVerifiedAt IS NULL');
        }
        if (query.registeredFrom) {
            queryBuilder.andWhere('user.createdAt >= :registeredFrom', {
                registeredFrom: query.registeredFrom,
            });
        }
        if (query.registeredTo) {
            queryBuilder.andWhere('user.createdAt <= :registeredTo', {
                registeredTo: query.registeredTo,
            });
        }
        const [users, total] = await queryBuilder
            .orderBy('user.createdAt', 'DESC')
            .addOrderBy('user.id', 'ASC')
            .skip((query.page - 1) * query.limit)
            .take(query.limit)
            .getManyAndCount();
        return {
            data: users.map(admin_user_response_1.toAdminUserResponse),
            meta: {
                page: query.page,
                limit: query.limit,
                total,
                totalPages: Math.ceil(total / query.limit),
            },
        };
    }
    async findOne(id) {
        const user = await this.userRepository.findOne({ where: { id } });
        if (!user) {
            throw new common_1.NotFoundException('User was not found');
        }
        return (0, admin_user_response_1.toAdminUserResponse)(user);
    }
    async updateStatus(id, dto, actor) {
        const user = await this.userRepository.findOne({ where: { id } });
        if (!user) {
            throw new common_1.NotFoundException('User was not found');
        }
        if (user.id === actor.id && user.status !== dto.status) {
            throw new common_1.ForbiddenException('Admins cannot change their own status');
        }
        if (user.role === roles_enum_1.UserRole.SUPER_ADMIN &&
            actor.role !== roles_enum_1.UserRole.SUPER_ADMIN) {
            throw new common_1.ForbiddenException('Only a super admin can manage a super admin account');
        }
        if (user.role === roles_enum_1.UserRole.ADMIN && actor.role === roles_enum_1.UserRole.ADMIN) {
            throw new common_1.ForbiddenException('Only a super admin can manage an admin account');
        }
        if (user.status !== dto.status) {
            user.status = dto.status;
            await this.userRepository.save(user);
            if (dto.status !== roles_enum_1.AccountStatus.ACTIVE) {
                await this.sessionRepository.update({ userId: user.id, revokedAt: (0, typeorm_2.IsNull)() }, { revokedAt: new Date() });
            }
        }
        return (0, admin_user_response_1.toAdminUserResponse)(user);
    }
};
exports.AdminUsersService = AdminUsersService;
exports.AdminUsersService = AdminUsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.UserEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(session_entity_1.SessionEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], AdminUsersService);
//# sourceMappingURL=admin-users.service.js.map