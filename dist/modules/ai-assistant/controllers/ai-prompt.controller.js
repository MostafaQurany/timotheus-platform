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
exports.AiPromptController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const swagger_1 = require("@nestjs/swagger");
const admin_roles_guard_1 = require("../../../common/guards/admin-roles.guard");
const prompt_version_dto_1 = require("../dto/prompt-version.dto");
const ai_prompt_service_1 = require("../services/ai-prompt.service");
let AiPromptController = class AiPromptController {
    constructor(promptService) {
        this.promptService = promptService;
    }
    async list() {
        return { success: true, data: await this.promptService.list() };
    }
    async create(dto, request) {
        return {
            success: true,
            data: await this.promptService.create(dto, request.user.id),
        };
    }
    async updateDraft(id, dto) {
        return {
            success: true,
            data: await this.promptService.updateDraft(id, dto),
        };
    }
    async publish(id, request) {
        return {
            success: true,
            data: await this.promptService.publish(id, request.user.id),
        };
    }
    async rollback(id, request) {
        return {
            success: true,
            data: await this.promptService.rollback(id, request.user.id),
        };
    }
};
exports.AiPromptController = AiPromptController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AiPromptController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [prompt_version_dto_1.CreatePromptVersionDto, Object]),
    __metadata("design:returntype", Promise)
], AiPromptController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, prompt_version_dto_1.UpdatePromptVersionDto]),
    __metadata("design:returntype", Promise)
], AiPromptController.prototype, "updateDraft", null);
__decorate([
    (0, common_1.Post)(':id/publish'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AiPromptController.prototype, "publish", null);
__decorate([
    (0, common_1.Post)(':id/rollback'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AiPromptController.prototype, "rollback", null);
exports.AiPromptController = AiPromptController = __decorate([
    (0, swagger_1.ApiTags)('Admin AI Prompts'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt'), admin_roles_guard_1.AdminRolesGuard),
    (0, common_1.Controller)('api/v1/admin/ai/prompts'),
    __metadata("design:paramtypes", [ai_prompt_service_1.AiPromptService])
], AiPromptController);
//# sourceMappingURL=ai-prompt.controller.js.map