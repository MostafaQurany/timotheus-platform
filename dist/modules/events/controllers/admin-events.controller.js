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
exports.AdminEventsController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const passport_1 = require("@nestjs/passport");
const swagger_1 = require("@nestjs/swagger");
const admin_roles_guard_1 = require("../../../common/guards/admin-roles.guard");
const create_event_dto_1 = require("../dto/create-event.dto");
const event_query_dto_1 = require("../dto/event-query.dto");
const update_event_dto_1 = require("../dto/update-event.dto");
const events_media_storage_service_1 = require("../services/events-media-storage.service");
const events_service_1 = require("../services/events.service");
let AdminEventsController = class AdminEventsController {
    constructor(eventsService, mediaStorage) {
        this.eventsService = eventsService;
        this.mediaStorage = mediaStorage;
    }
    findAll(query) {
        return this.eventsService.findAdminEvents(query);
    }
    findOne(id) {
        return this.eventsService.findAdminEvent(id);
    }
    create(dto, request) {
        return this.eventsService.createEvent(dto, request.user.id);
    }
    async uploadMedia(file) {
        if (!file)
            throw new common_1.BadRequestException('A media file is required');
        const mediaType = events_media_storage_service_1.EventsMediaStorageService.coverageTypeForMime(file.mimetype);
        const saved = await this.mediaStorage.save(file, mediaType);
        return { mediaUrl: saved.mediaUrl, thumbnailUrl: null };
    }
    async uploadCover(file) {
        if (!file)
            throw new common_1.BadRequestException('A cover image file is required');
        const saved = await this.mediaStorage.save(file, 'cover');
        return {
            success: true,
            message: 'Event cover uploaded successfully',
            data: { coverImage: saved.mediaUrl },
        };
    }
    update(id, dto) {
        return this.eventsService.updateEvent(id, dto);
    }
    publish(id) {
        return this.eventsService.publishEvent(id);
    }
    unpublish(id) {
        return this.eventsService.unpublishEvent(id);
    }
    remove(id) {
        return this.eventsService.removeEvent(id);
    }
};
exports.AdminEventsController = AdminEventsController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List events for administration' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, enum: ['draft', 'published', 'archived'] }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [event_query_dto_1.EventQueryDto]),
    __metadata("design:returntype", void 0)
], AdminEventsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Retrieve an event for administration' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminEventsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create an event draft' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_event_dto_1.CreateEventDto, Object]),
    __metadata("design:returntype", void 0)
], AdminEventsController.prototype, "create", null);
__decorate([
    (0, common_1.Post)('media/upload'),
    (0, swagger_1.ApiOperation)({ summary: 'Upload an event cover or coverage media file' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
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
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminEventsController.prototype, "uploadMedia", null);
__decorate([
    (0, common_1.Post)('cover'),
    (0, swagger_1.ApiOperation)({ summary: 'Upload an event cover image' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        limits: { fileSize: 8 * 1024 * 1024 },
        fileFilter: (_request, file, callback) => {
            if (!events_media_storage_service_1.EventsMediaStorageService.supportsCoverType(file.mimetype)) {
                callback(new common_1.BadRequestException('Only JPEG, PNG, and WebP cover images are allowed'), false);
                return;
            }
            callback(null, true);
        },
    })),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminEventsController.prototype, "uploadCover", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update an event' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_event_dto_1.UpdateEventDto]),
    __metadata("design:returntype", void 0)
], AdminEventsController.prototype, "update", null);
__decorate([
    (0, common_1.Patch)(':id/publish'),
    (0, swagger_1.ApiOperation)({ summary: 'Publish an event' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminEventsController.prototype, "publish", null);
__decorate([
    (0, common_1.Patch)(':id/unpublish'),
    (0, swagger_1.ApiOperation)({ summary: 'Unpublish an event' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminEventsController.prototype, "unpublish", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete an event' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminEventsController.prototype, "remove", null);
exports.AdminEventsController = AdminEventsController = __decorate([
    (0, swagger_1.ApiTags)('Admin Events'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt'), admin_roles_guard_1.AdminRolesGuard),
    (0, common_1.Controller)('api/v1/admin/events'),
    __metadata("design:paramtypes", [events_service_1.EventsService,
        events_media_storage_service_1.EventsMediaStorageService])
], AdminEventsController);
//# sourceMappingURL=admin-events.controller.js.map