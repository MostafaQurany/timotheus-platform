"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const admin_roles_guard_1 = require("../../common/guards/admin-roles.guard");
const authentication_module_1 = require("../authentication/authentication.module");
const session_entity_1 = require("../users/entities/session.entity");
const user_entity_1 = require("../users/entities/user.entity");
const admin_auth_controller_1 = require("./auth/admin-auth.controller");
const admin_dashboard_controller_1 = require("./dashboard/admin-dashboard.controller");
const admin_dashboard_service_1 = require("./dashboard/admin-dashboard.service");
const admin_users_controller_1 = require("./users/admin-users.controller");
const admin_users_service_1 = require("./users/admin-users.service");
let AdminModule = class AdminModule {
};
exports.AdminModule = AdminModule;
exports.AdminModule = AdminModule = __decorate([
    (0, common_1.Module)({
        imports: [
            authentication_module_1.AuthenticationModule,
            typeorm_1.TypeOrmModule.forFeature([user_entity_1.UserEntity, session_entity_1.SessionEntity]),
        ],
        controllers: [
            admin_auth_controller_1.AdminAuthController,
            admin_dashboard_controller_1.AdminDashboardController,
            admin_users_controller_1.AdminUsersController,
        ],
        providers: [admin_roles_guard_1.AdminRolesGuard, admin_dashboard_service_1.AdminDashboardService, admin_users_service_1.AdminUsersService],
    })
], AdminModule);
//# sourceMappingURL=admin.module.js.map