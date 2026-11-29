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
exports.AuthenticationService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const user_entity_1 = require("../../users/entities/user.entity");
const session_entity_1 = require("../../users/entities/session.entity");
const password_reset_token_entity_1 = require("../../users/entities/password-reset-token.entity");
const password_service_1 = require("./password.service");
const roles_enum_1 = require("../../../common/enums/roles.enum");
let AuthenticationService = class AuthenticationService {
    constructor(userRepository, sessionRepository, passwordResetRepository, passwordService, jwtService, configService) {
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
        this.passwordResetRepository = passwordResetRepository;
        this.passwordService = passwordService;
        this.jwtService = jwtService;
        this.configService = configService;
    }
    async register(dto, ipAddress, userAgent) {
        const normalizedEmail = dto.email.trim().toLowerCase();
        const existingUser = await this.userRepository.findOne({
            where: { email: normalizedEmail },
        });
        if (existingUser) {
            throw new common_1.ConflictException('An account with this email address already exists');
        }
        const passwordHash = await this.passwordService.hashPassword(dto.password);
        const user = this.userRepository.create({
            fullName: dto.fullName.trim(),
            email: normalizedEmail,
            passwordHash,
            role: roles_enum_1.UserRole.STUDENT,
            status: roles_enum_1.AccountStatus.ACTIVE,
        });
        const savedUser = await this.userRepository.save(user);
        return this.createSession(savedUser, ipAddress, userAgent);
    }
    async login(dto, ipAddress, userAgent, allowedRoles) {
        const normalizedEmail = dto.email.trim().toLowerCase();
        const user = await this.userRepository
            .createQueryBuilder('user')
            .addSelect('user.passwordHash')
            .where('user.email = :email', { email: normalizedEmail })
            .getOne();
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        const isMatch = await this.passwordService.verifyPassword(user.passwordHash, dto.password);
        if (!isMatch) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        if (allowedRoles && !allowedRoles.includes(user.role)) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        if (user.status !== roles_enum_1.AccountStatus.ACTIVE) {
            throw new common_1.UnauthorizedException(`Account is ${user.status}`);
        }
        return this.createSession(user, ipAddress, userAgent);
    }
    async refreshTokens(dto, ipAddress, userAgent, allowedRoles) {
        const tokenHash = this.passwordService.hashToken(dto.refreshToken);
        const session = await this.sessionRepository.findOne({
            where: {
                refreshTokenHash: tokenHash,
                expiresAt: (0, typeorm_2.MoreThan)(new Date()),
            },
            relations: ['user'],
        });
        if (!session || session.revokedAt) {
            throw new common_1.UnauthorizedException('Refresh token is invalid or expired');
        }
        session.revokedAt = new Date();
        await this.sessionRepository.save(session);
        if (session.user.status !== roles_enum_1.AccountStatus.ACTIVE) {
            throw new common_1.UnauthorizedException('Account is no longer active');
        }
        if (allowedRoles && !allowedRoles.includes(session.user.role)) {
            throw new common_1.UnauthorizedException('Refresh token is invalid or expired');
        }
        return this.createSession(session.user, ipAddress, userAgent);
    }
    async logout(userId, sessionId) {
        if (sessionId) {
            await this.sessionRepository.update({ id: sessionId, userId }, { revokedAt: new Date() });
        }
        else {
            await this.sessionRepository.update({ userId, revokedAt: null }, { revokedAt: new Date() });
        }
        return { success: true, message: 'Logged out successfully' };
    }
    async forgotPassword(dto, allowedRoles) {
        const normalizedEmail = dto.email.trim().toLowerCase();
        const user = await this.userRepository.findOne({ where: { email: normalizedEmail } });
        if (user &&
            user.status === roles_enum_1.AccountStatus.ACTIVE &&
            (!allowedRoles || allowedRoles.includes(user.role))) {
            const rawToken = this.passwordService.generateSecureToken(32);
            const tokenHash = this.passwordService.hashToken(rawToken);
            const minutes = Number(this.configService.get('PASSWORD_RESET_EXPIRES_IN_MINUTES') || 60);
            const expiresAt = new Date(Date.now() + minutes * 60 * 1000);
            const resetEntity = this.passwordResetRepository.create({
                userId: user.id,
                tokenHash,
                expiresAt,
            });
            await this.passwordResetRepository.save(resetEntity);
        }
        return {
            success: true,
            message: 'If an eligible account exists, the recovery request has been accepted.',
        };
    }
    async resetPassword(dto, allowedRoles) {
        const tokenHash = this.passwordService.hashToken(dto.token);
        const resetRecord = await this.passwordResetRepository.findOne({
            where: {
                tokenHash,
                expiresAt: (0, typeorm_2.MoreThan)(new Date()),
            },
            relations: ['user'],
        });
        if (!resetRecord ||
            resetRecord.usedAt ||
            (allowedRoles && !allowedRoles.includes(resetRecord.user.role))) {
            throw new common_1.BadRequestException('Reset token is invalid or has expired');
        }
        const newHash = await this.passwordService.hashPassword(dto.newPassword);
        await this.userRepository.update(resetRecord.userId, { passwordHash: newHash });
        resetRecord.usedAt = new Date();
        await this.passwordResetRepository.save(resetRecord);
        await this.sessionRepository.update({ userId: resetRecord.userId, revokedAt: null }, { revokedAt: new Date() });
        return {
            success: true,
            message: 'Password has been reset successfully. Please log in with your new password.',
        };
    }
    async createSession(user, ipAddress, userAgent) {
        const rawRefreshToken = this.passwordService.generateSecureToken(40);
        const refreshTokenHash = this.passwordService.hashToken(rawRefreshToken);
        const refreshDays = Number(this.configService.get('JWT_REFRESH_EXPIRES_IN_DAYS') || 30);
        const expiresAt = new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000);
        const session = this.sessionRepository.create({
            userId: user.id,
            refreshTokenHash,
            expiresAt,
            ipAddress: ipAddress || null,
            userAgent: userAgent || null,
        });
        const savedSession = await this.sessionRepository.save(session);
        const accessToken = this.jwtService.sign({
            sub: user.id,
            email: user.email,
            role: user.role,
            sid: savedSession.id,
        });
        return {
            success: true,
            data: {
                user: {
                    id: user.id,
                    fullName: user.fullName,
                    email: user.email,
                    role: user.role,
                    status: user.status,
                },
                tokens: {
                    accessToken,
                    refreshToken: rawRefreshToken,
                    tokenType: 'Bearer',
                    expiresIn: this.configService.get('JWT_ACCESS_EXPIRES_IN') || '15m',
                },
            },
        };
    }
};
exports.AuthenticationService = AuthenticationService;
exports.AuthenticationService = AuthenticationService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.UserEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(session_entity_1.SessionEntity)),
    __param(2, (0, typeorm_1.InjectRepository)(password_reset_token_entity_1.PasswordResetTokenEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        password_service_1.PasswordService,
        jwt_1.JwtService,
        config_1.ConfigService])
], AuthenticationService);
//# sourceMappingURL=authentication.service.js.map