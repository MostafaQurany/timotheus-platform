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
exports.AdminAuthController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const swagger_1 = require("@nestjs/swagger");
const admin_roles_constant_1 = require("../../../common/constants/admin-roles.constant");
const admin_roles_guard_1 = require("../../../common/guards/admin-roles.guard");
const forgot_password_dto_1 = require("../../authentication/dto/forgot-password.dto");
const login_dto_1 = require("../../authentication/dto/login.dto");
const refresh_token_dto_1 = require("../../authentication/dto/refresh-token.dto");
const reset_password_dto_1 = require("../../authentication/dto/reset-password.dto");
const authentication_service_1 = require("../../authentication/services/authentication.service");
let AdminAuthController = class AdminAuthController {
    constructor(authenticationService) {
        this.authenticationService = authenticationService;
    }
    login(dto, request) {
        const metadata = this.getClientMetadata(request);
        return this.authenticationService.login(dto, metadata.ipAddress, metadata.userAgent, admin_roles_constant_1.ADMIN_ROLES);
    }
    refresh(dto, request) {
        const metadata = this.getClientMetadata(request);
        return this.authenticationService.refreshTokens(dto, metadata.ipAddress, metadata.userAgent, admin_roles_constant_1.ADMIN_ROLES);
    }
    forgotPassword(dto) {
        return this.authenticationService.forgotPassword(dto, admin_roles_constant_1.ADMIN_ROLES);
    }
    resetPassword(dto) {
        return this.authenticationService.resetPassword(dto, admin_roles_constant_1.ADMIN_ROLES);
    }
    logout(request) {
        return this.authenticationService.logout(request.user.id, request.user.sid);
    }
    me(request) {
        const { id, fullName, email, role, status, emailVerifiedAt, createdAt } = request.user;
        return {
            success: true,
            data: {
                id,
                fullName,
                email,
                role,
                status,
                emailVerified: emailVerifiedAt !== null,
                emailVerifiedAt,
                createdAt,
            },
        };
    }
    getClientMetadata(request) {
        return {
            ipAddress: request.ip || request.socket.remoteAddress,
            userAgent: request.get('user-agent'),
        };
    }
};
exports.AdminAuthController = AdminAuthController;
__decorate([
    (0, common_1.Post)('login'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Log in with an existing admin account' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Admin authentication successful' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Invalid admin credentials' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [login_dto_1.LoginDto, Object]),
    __metadata("design:returntype", void 0)
], AdminAuthController.prototype, "login", null);
__decorate([
    (0, common_1.Post)('refresh'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Rotate an admin refresh token' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [refresh_token_dto_1.RefreshTokenDto, Object]),
    __metadata("design:returntype", void 0)
], AdminAuthController.prototype, "refresh", null);
__decorate([
    (0, common_1.Post)('forgot-password'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Request password recovery for an admin account' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [forgot_password_dto_1.ForgotPasswordDto]),
    __metadata("design:returntype", void 0)
], AdminAuthController.prototype, "forgotPassword", null);
__decorate([
    (0, common_1.Post)('reset-password'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Reset an admin password with a valid token' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [reset_password_dto_1.ResetPasswordDto]),
    __metadata("design:returntype", void 0)
], AdminAuthController.prototype, "resetPassword", null);
__decorate([
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt'), admin_roles_guard_1.AdminRolesGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Post)('logout'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Revoke the current admin session' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AdminAuthController.prototype, "logout", null);
__decorate([
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt'), admin_roles_guard_1.AdminRolesGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Get)('me'),
    (0, swagger_1.ApiOperation)({ summary: 'Retrieve the current admin profile' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AdminAuthController.prototype, "me", null);
exports.AdminAuthController = AdminAuthController = __decorate([
    (0, swagger_1.ApiTags)('Admin Authentication'),
    (0, common_1.Controller)('api/v1/admin/auth'),
    __metadata("design:paramtypes", [authentication_service_1.AuthenticationService])
], AdminAuthController);
//# sourceMappingURL=admin-auth.controller.js.map