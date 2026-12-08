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
exports.AdminEventCoveragesController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const passport_1 = require("@nestjs/passport");
const swagger_1 = require("@nestjs/swagger");
const admin_roles_guard_1 = require("../../../common/guards/admin-roles.guard");
const add_coverage_media_dto_1 = require("../dto/add-coverage-media.dto");
const coverage_query_dto_1 = require("../dto/coverage-query.dto");
const create_event_coverage_dto_1 = require("../dto/create-event-coverage.dto");
const update_coverage_media_dto_1 = require("../dto/update-coverage-media.dto");
const update_event_coverage_dto_1 = require("../dto/update-event-coverage.dto");
const events_media_storage_service_1 = require("../services/events-media-storage.service");
const events_service_1 = require("../services/events.service");
let AdminEventCoveragesController = class AdminEventCoveragesController {
    constructor(eventsService, mediaStorage) {
        this.eventsService = eventsService;
        this.mediaStorage = mediaStorage;
    }
    findAll(query) {
        return this.eventsService.findAdminCoverages(query);
    }
    findOne(id) {
        return this.eventsService.findAdminCoverage(id);
    }
    create(dto, request) {
        return this.eventsService.createCoverage(dto, request.user.id);
    }
    update(id, dto) {
        return this.eventsService.updateCoverage(id, dto);
    }
    addMedia(id, file, dto = {}) {
        return this.eventsService.addCoverageMedia(id, file, dto);
    }
    updateMedia(id, mediaId, dto) {
        return this.eventsService.updateCoverageMedia(id, mediaId, dto);
    }
    removeMedia(id, mediaId) {
        return this.eventsService.removeCoverageMedia(id, mediaId);
    }
    publish(id) {
        return this.eventsService.publishCoverage(id);
    }
    unpublish(id) {
        return this.eventsService.unpublishCoverage(id);
    }
    remove(id) {
        return this.eventsService.removeCoverage(id);
    }
};
exports.AdminEventCoveragesController = AdminEventCoveragesController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List event coverages for administration' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, enum: ['draft', 'published', 'archived'] }),
    (0, swagger_1.ApiQuery)({ name: 'eventId', required: false, type: String }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [coverage_query_dto_1.CoverageQueryDto]),
    __metadata("design:returntype", void 0)
], AdminEventCoveragesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Retrieve event coverage for administration' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminEventCoveragesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create an event coverage draft' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_event_coverage_dto_1.CreateEventCoverageDto, Object]),
    __metadata("design:returntype", void 0)
], AdminEventCoveragesController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update event coverage' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_event_coverage_dto_1.UpdateEventCoverageDto]),
    __metadata("design:returntype", void 0)
], AdminEventCoveragesController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/media'),
    (0, swagger_1.ApiOperation)({ summary: 'Add an uploaded event coverage image or video' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data', 'application/json'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        limits: { fileSize: 100 * 1024 * 1024 },
        fileFilter: (_request, file, callback) => {
            if (!events_media_storage_service_1.EventsMediaStorageService.supportsCoverageType(file.mimetype)) {
                callback(new common_1.BadRequestException('Only JPEG, PNG, WebP, MP4, MOV, and WebM files are allowed'), false);
                return;
            }
            callback(null, true);
        },
    })),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.UploadedFile)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, add_coverage_media_dto_1.AddCoverageMediaDto]),
    __metadata("design:returntype", void 0)
], AdminEventCoveragesController.prototype, "addMedia", null);
__decorate([
    (0, common_1.Patch)(':id/media/:mediaId'),
    (0, swagger_1.ApiOperation)({ summary: 'Update coverage media order or thumbnail' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Param)('mediaId', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, update_coverage_media_dto_1.UpdateCoverageMediaDto]),
    __metadata("design:returntype", void 0)
], AdminEventCoveragesController.prototype, "updateMedia", null);
__decorate([
    (0, common_1.Delete)(':id/media/:mediaId'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete coverage media' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Param)('mediaId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], AdminEventCoveragesController.prototype, "removeMedia", null);
__decorate([
    (0, common_1.Patch)(':id/publish'),
    (0, swagger_1.ApiOperation)({ summary: 'Publish event coverage' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminEventCoveragesController.prototype, "publish", null);
__decorate([
    (0, common_1.Patch)(':id/unpublish'),
    (0, swagger_1.ApiOperation)({ summary: 'Unpublish event coverage' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminEventCoveragesController.prototype, "unpublish", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete event coverage' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminEventCoveragesController.prototype, "remove", null);
exports.AdminEventCoveragesController = AdminEventCoveragesController = __decorate([
    (0, swagger_1.ApiTags)('Admin Event Coverages'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt'), admin_roles_guard_1.AdminRolesGuard),
    (0, common_1.Controller)('api/v1/admin/event-coverages'),
    __metadata("design:paramtypes", [events_service_1.EventsService,
        events_media_storage_service_1.EventsMediaStorageService])
], AdminEventCoveragesController);
//# sourceMappingURL=admin-event-coverages.controller.js.map