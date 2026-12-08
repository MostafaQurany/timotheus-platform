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
exports.OpenHeavensController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const open_heavens_service_1 = require("../services/open-heavens.service");
let OpenHeavensController = class OpenHeavensController {
    constructor(service) {
        this.service = service;
    }
    overview(header, lang) { return this.service.publicOverview(header, lang); }
    schedules(header, lang) { return this.service.publicSchedules(header, lang); }
    schedule(id, header, lang) { return this.service.publicSchedule(id, header, lang); }
    groups(header, lang) { return this.service.publicGroups(header, lang); }
    group(id, header, lang) { return this.service.publicGroup(id, header, lang); }
    meetings(header, lang) { return this.service.publicMeetings(header, lang); }
    meeting(id, header, lang) { return this.service.publicMeeting(id, header, lang); }
};
exports.OpenHeavensController = OpenHeavensController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get Open Heavens overview' }),
    __param(0, (0, common_1.Headers)('accept-language')),
    __param(1, (0, common_1.Query)('lang')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], OpenHeavensController.prototype, "overview", null);
__decorate([
    (0, common_1.Get)('schedules'),
    __param(0, (0, common_1.Headers)('accept-language')),
    __param(1, (0, common_1.Query)('lang')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], OpenHeavensController.prototype, "schedules", null);
__decorate([
    (0, common_1.Get)('schedules/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Headers)('accept-language')),
    __param(2, (0, common_1.Query)('lang')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], OpenHeavensController.prototype, "schedule", null);
__decorate([
    (0, common_1.Get)('groups'),
    __param(0, (0, common_1.Headers)('accept-language')),
    __param(1, (0, common_1.Query)('lang')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], OpenHeavensController.prototype, "groups", null);
__decorate([
    (0, common_1.Get)('groups/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Headers)('accept-language')),
    __param(2, (0, common_1.Query)('lang')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], OpenHeavensController.prototype, "group", null);
__decorate([
    (0, common_1.Get)('meetings'),
    __param(0, (0, common_1.Headers)('accept-language')),
    __param(1, (0, common_1.Query)('lang')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], OpenHeavensController.prototype, "meetings", null);
__decorate([
    (0, common_1.Get)('meetings/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Headers)('accept-language')),
    __param(2, (0, common_1.Query)('lang')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], OpenHeavensController.prototype, "meeting", null);
exports.OpenHeavensController = OpenHeavensController = __decorate([
    (0, swagger_1.ApiTags)('Open Heavens'),
    (0, common_1.Controller)('api/v1/open-heavens'),
    __metadata("design:paramtypes", [open_heavens_service_1.OpenHeavensService])
], OpenHeavensController);
//# sourceMappingURL=open-heavens.controller.js.map