"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenHeavensModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const authentication_module_1 = require("../authentication/authentication.module");
const admin_roles_guard_1 = require("../../common/guards/admin-roles.guard");
const admin_open_heavens_controller_1 = require("./controllers/admin-open-heavens.controller");
const open_heavens_controller_1 = require("./controllers/open-heavens.controller");
const open_heavens_entity_1 = require("./entities/open-heavens.entity");
const open_heavens_service_1 = require("./services/open-heavens.service");
let OpenHeavensModule = class OpenHeavensModule {
};
exports.OpenHeavensModule = OpenHeavensModule;
exports.OpenHeavensModule = OpenHeavensModule = __decorate([
    (0, common_1.Module)({
        imports: [
            authentication_module_1.AuthenticationModule,
            typeorm_1.TypeOrmModule.forFeature([
                open_heavens_entity_1.PrayerScheduleEntity,
                open_heavens_entity_1.PrayerGroupEntity,
                open_heavens_entity_1.PrayerMeetingEntity,
            ]),
        ],
        controllers: [open_heavens_controller_1.OpenHeavensController, admin_open_heavens_controller_1.AdminOpenHeavensController],
        providers: [open_heavens_service_1.OpenHeavensService, admin_roles_guard_1.AdminRolesGuard],
        exports: [open_heavens_service_1.OpenHeavensService],
    })
], OpenHeavensModule);
//# sourceMappingURL=open-heavens.module.js.map