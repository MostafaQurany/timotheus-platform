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
exports.AdminLighthouseController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const passport_1 = require("@nestjs/passport");
const swagger_1 = require("@nestjs/swagger");
const admin_roles_guard_1 = require("../../../common/guards/admin-roles.guard");
const create_lighthouse_link_dto_1 = require("../dto/create-lighthouse-link.dto");
const lighthouse_links_query_dto_1 = require("../dto/lighthouse-links-query.dto");
const update_lighthouse_link_dto_1 = require("../dto/update-lighthouse-link.dto");
const lighthouse_image_storage_service_1 = require("../services/lighthouse-image-storage.service");
const lighthouse_service_1 = require("../services/lighthouse.service");
let AdminLighthouseController = class AdminLighthouseController {
    constructor(lighthouseService, imageStorageService) {
        this.lighthouseService = lighthouseService;
        this.imageStorageService = imageStorageService;
    }
    findAll(query) {
        return this.lighthouseService.findAllAdmin(query);
    }
    findOne(id) {
        return this.lighthouseService.findOneAdmin(id);
    }
    create(dto, request) {
        return this.lighthouseService.create(dto, request.user.id);
    }
    uploadImage(file) {
        if (!file) {
            throw new common_1.BadRequestException('An image file is required');
        }
        return this.imageStorageService.save(file);
    }
    update(id, dto) {
        return this.lighthouseService.update(id, dto);
    }
    publish(id) {
        return this.lighthouseService.publish(id);
    }
    unpublish(id) {
        return this.lighthouseService.unpublish(id);
    }
    remove(id) {
        return this.lighthouseService.remove(id);
    }
};
exports.AdminLighthouseController = AdminLighthouseController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List LightHouse links for administration' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [lighthouse_links_query_dto_1.LighthouseLinksQueryDto]),
    __metadata("design:returntype", void 0)
], AdminLighthouseController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Retrieve a LightHouse link for administration' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminLighthouseController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a LightHouse link draft' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_lighthouse_link_dto_1.CreateLighthouseLinkDto, Object]),
    __metadata("design:returntype", void 0)
], AdminLighthouseController.prototype, "create", null);
__decorate([
    (0, common_1.Post)('images'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        limits: { fileSize: 5 * 1024 * 1024 },
        fileFilter: (_request, file, callback) => {
            if (!lighthouse_image_storage_service_1.LighthouseImageStorageService.supportsImageType(file.mimetype)) {
                callback(new common_1.BadRequestException('Only JPEG, PNG, and WebP images are allowed'), false);
                return;
            }
            callback(null, true);
        },
    })),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AdminLighthouseController.prototype, "uploadImage", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update a LightHouse link' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_lighthouse_link_dto_1.UpdateLighthouseLinkDto]),
    __metadata("design:returntype", void 0)
], AdminLighthouseController.prototype, "update", null);
__decorate([
    (0, common_1.Patch)(':id/publish'),
    (0, swagger_1.ApiOperation)({ summary: 'Publish a LightHouse link' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminLighthouseController.prototype, "publish", null);
__decorate([
    (0, common_1.Patch)(':id/unpublish'),
    (0, swagger_1.ApiOperation)({ summary: 'Unpublish a LightHouse link' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminLighthouseController.prototype, "unpublish", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete a LightHouse link' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminLighthouseController.prototype, "remove", null);
exports.AdminLighthouseController = AdminLighthouseController = __decorate([
    (0, swagger_1.ApiTags)('Admin LightHouse'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt'), admin_roles_guard_1.AdminRolesGuard),
    (0, common_1.Controller)('api/v1/admin/lighthouse/links'),
    __metadata("design:paramtypes", [lighthouse_service_1.LighthouseService,
        lighthouse_image_storage_service_1.LighthouseImageStorageService])
], AdminLighthouseController);
//# sourceMappingURL=admin-lighthouse.controller.js.map