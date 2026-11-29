"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LighthouseModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const admin_roles_guard_1 = require("../../common/guards/admin-roles.guard");
const authentication_module_1 = require("../authentication/authentication.module");
const admin_lighthouse_controller_1 = require("./controllers/admin-lighthouse.controller");
const lighthouse_controller_1 = require("./controllers/lighthouse.controller");
const lighthouse_link_entity_1 = require("./entities/lighthouse-link.entity");
const lighthouse_image_storage_service_1 = require("./services/lighthouse-image-storage.service");
const lighthouse_service_1 = require("./services/lighthouse.service");
let LighthouseModule = class LighthouseModule {
};
exports.LighthouseModule = LighthouseModule;
exports.LighthouseModule = LighthouseModule = __decorate([
    (0, common_1.Module)({
        imports: [
            authentication_module_1.AuthenticationModule,
            typeorm_1.TypeOrmModule.forFeature([lighthouse_link_entity_1.LighthouseLinkEntity]),
        ],
        controllers: [lighthouse_controller_1.LighthouseController, admin_lighthouse_controller_1.AdminLighthouseController],
        providers: [admin_roles_guard_1.AdminRolesGuard, lighthouse_image_storage_service_1.LighthouseImageStorageService, lighthouse_service_1.LighthouseService],
        exports: [lighthouse_service_1.LighthouseService],
    })
], LighthouseModule);
//# sourceMappingURL=lighthouse.module.js.map