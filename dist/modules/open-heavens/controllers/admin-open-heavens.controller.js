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
exports.AdminOpenHeavensController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const swagger_1 = require("@nestjs/swagger");
const admin_roles_guard_1 = require("../../../common/guards/admin-roles.guard");
const open_heavens_dto_1 = require("../dto/open-heavens.dto");
const status_dto_1 = require("../dto/status.dto");
const open_heavens_service_1 = require("../services/open-heavens.service");
let AdminOpenHeavensController = class AdminOpenHeavensController {
    constructor(service) {
        this.service = service;
    }
    overview() { return this.service.overview(); }
    async schedules() { return { success: true, data: await this.service.listSchedules() }; }
    createSchedule(dto, req) { return this.service.createSchedule(dto, req.user.id); }
    schedule(id) { return this.service.schedule(id); }
    updateSchedule(id, dto, req) { return this.service.updateSchedule(id, dto, req.user.id); }
    statusSchedule(id, dto, req) { return this.service.statusSchedule(id, dto.status, req.user.id); }
    deleteSchedule(id) { return this.service.deleteSchedule(id); }
    async groups() { return { success: true, data: await this.service.listGroups() }; }
    createGroup(dto, req) { return this.service.createGroup(dto, req.user.id); }
    group(id) { return this.service.group(id); }
    updateGroup(id, dto, req) { return this.service.updateGroup(id, dto, req.user.id); }
    statusGroup(id, dto, req) { return this.service.statusGroup(id, dto.status, req.user.id); }
    deleteGroup(id) { return this.service.deleteGroup(id); }
    async meetings() { return { success: true, data: await this.service.listMeetings() }; }
    createMeeting(dto, req) { return this.service.createMeeting(dto, req.user.id); }
    meeting(id) { return this.service.meeting(id); }
    updateMeeting(id, dto, req) { return this.service.updateMeeting(id, dto, req.user.id); }
    statusMeeting(id, dto, req) { return this.service.statusMeeting(id, dto.status, req.user.id); }
    deleteMeeting(id) { return this.service.deleteMeeting(id); }
};
exports.AdminOpenHeavensController = AdminOpenHeavensController;
__decorate([
    (0, common_1.Get)('overview'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminOpenHeavensController.prototype, "overview", null);
__decorate([
    (0, common_1.Get)('schedules'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminOpenHeavensController.prototype, "schedules", null);
__decorate([
    (0, common_1.Post)('schedules'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [open_heavens_dto_1.CreatePrayerScheduleDto, Object]),
    __metadata("design:returntype", void 0)
], AdminOpenHeavensController.prototype, "createSchedule", null);
__decorate([
    (0, common_1.Get)('schedules/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminOpenHeavensController.prototype, "schedule", null);
__decorate([
    (0, common_1.Patch)('schedules/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, open_heavens_dto_1.UpdatePrayerScheduleDto, Object]),
    __metadata("design:returntype", void 0)
], AdminOpenHeavensController.prototype, "updateSchedule", null);
__decorate([
    (0, common_1.Patch)('schedules/:id/status'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, status_dto_1.PrayerContentStatusDto, Object]),
    __metadata("design:returntype", void 0)
], AdminOpenHeavensController.prototype, "statusSchedule", null);
__decorate([
    (0, common_1.Delete)('schedules/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminOpenHeavensController.prototype, "deleteSchedule", null);
__decorate([
    (0, common_1.Get)('groups'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminOpenHeavensController.prototype, "groups", null);
__decorate([
    (0, common_1.Post)('groups'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [open_heavens_dto_1.CreatePrayerGroupDto, Object]),
    __metadata("design:returntype", void 0)
], AdminOpenHeavensController.prototype, "createGroup", null);
__decorate([
    (0, common_1.Get)('groups/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminOpenHeavensController.prototype, "group", null);
__decorate([
    (0, common_1.Patch)('groups/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, open_heavens_dto_1.UpdatePrayerGroupDto, Object]),
    __metadata("design:returntype", void 0)
], AdminOpenHeavensController.prototype, "updateGroup", null);
__decorate([
    (0, common_1.Patch)('groups/:id/status'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, status_dto_1.PrayerContentStatusDto, Object]),
    __metadata("design:returntype", void 0)
], AdminOpenHeavensController.prototype, "statusGroup", null);
__decorate([
    (0, common_1.Delete)('groups/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminOpenHeavensController.prototype, "deleteGroup", null);
__decorate([
    (0, common_1.Get)('meetings'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminOpenHeavensController.prototype, "meetings", null);
__decorate([
    (0, common_1.Post)('meetings'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [open_heavens_dto_1.CreatePrayerMeetingDto, Object]),
    __metadata("design:returntype", void 0)
], AdminOpenHeavensController.prototype, "createMeeting", null);
__decorate([
    (0, common_1.Get)('meetings/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminOpenHeavensController.prototype, "meeting", null);
__decorate([
    (0, common_1.Patch)('meetings/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, open_heavens_dto_1.UpdatePrayerMeetingDto, Object]),
    __metadata("design:returntype", void 0)
], AdminOpenHeavensController.prototype, "updateMeeting", null);
__decorate([
    (0, common_1.Patch)('meetings/:id/status'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, status_dto_1.PrayerMeetingStatusDto, Object]),
    __metadata("design:returntype", void 0)
], AdminOpenHeavensController.prototype, "statusMeeting", null);
__decorate([
    (0, common_1.Delete)('meetings/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminOpenHeavensController.prototype, "deleteMeeting", null);
exports.AdminOpenHeavensController = AdminOpenHeavensController = __decorate([
    (0, swagger_1.ApiTags)('Admin Open Heavens'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt'), admin_roles_guard_1.AdminRolesGuard),
    (0, common_1.Controller)('api/v1/open-heavens/admin'),
    __metadata("design:paramtypes", [open_heavens_service_1.OpenHeavensService])
], AdminOpenHeavensController);
//# sourceMappingURL=admin-open-heavens.controller.js.map