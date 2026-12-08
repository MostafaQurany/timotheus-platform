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
exports.EventMediaController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const events_service_1 = require("../services/events.service");
const MEDIA_TYPES = {
    jpg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    mp4: 'video/mp4',
    mov: 'video/quicktime',
    webm: 'video/webm',
};
let EventMediaController = class EventMediaController {
    constructor(eventsService) {
        this.eventsService = eventsService;
    }
    async serve(filename, response) {
        const type = MEDIA_TYPES[filename.split('.').pop()?.toLowerCase() ?? ''];
        if (!type)
            throw new common_1.NotFoundException('Event media was not found');
        const { path } = await this.eventsService.findPublishedMedia(filename);
        response.setHeader('Content-Type', type);
        response.setHeader('X-Content-Type-Options', 'nosniff');
        response.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
        response.sendFile(path, (error) => {
            if (error && !response.headersSent)
                response.status(404).end();
        });
    }
};
exports.EventMediaController = EventMediaController;
__decorate([
    (0, common_1.Get)(':filename'),
    (0, swagger_1.ApiOperation)({ summary: 'Serve media attached to a published event or coverage' }),
    (0, swagger_1.ApiParam)({ name: 'filename', type: String }),
    __param(0, (0, common_1.Param)('filename')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], EventMediaController.prototype, "serve", null);
exports.EventMediaController = EventMediaController = __decorate([
    (0, swagger_1.ApiTags)('Event Media'),
    (0, common_1.Controller)('api/v1/events-media'),
    __metadata("design:paramtypes", [events_service_1.EventsService])
], EventMediaController);
//# sourceMappingURL=event-media.controller.js.map