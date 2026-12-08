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
exports.AiKnowledgeController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const swagger_1 = require("@nestjs/swagger");
const platform_express_1 = require("@nestjs/platform-express");
const admin_roles_guard_1 = require("../../../common/guards/admin-roles.guard");
const knowledge_document_dto_1 = require("../dto/knowledge-document.dto");
const ai_knowledge_service_1 = require("../services/ai-knowledge.service");
let AiKnowledgeController = class AiKnowledgeController {
    constructor(knowledgeService) {
        this.knowledgeService = knowledgeService;
    }
    async list() {
        return { success: true, data: await this.knowledgeService.list() };
    }
    async upload(file, dto, request) {
        return {
            success: true,
            data: await this.knowledgeService.upload(file, dto, request.user.id),
        };
    }
    async preview(id) {
        return { success: true, data: await this.knowledgeService.getPreview(id) };
    }
    async getOne(id) {
        return { success: true, data: await this.knowledgeService.getOne(id) };
    }
    async update(id, dto) {
        return { success: true, data: await this.knowledgeService.update(id, dto) };
    }
    async process(id) {
        return { success: true, data: await this.knowledgeService.process(id) };
    }
    async retry(id) {
        return { success: true, data: await this.knowledgeService.process(id) };
    }
    async publish(id, request) {
        return {
            success: true,
            data: await this.knowledgeService.publish(id, request.user.id),
        };
    }
    async archive(id) {
        return { success: true, data: await this.knowledgeService.archive(id) };
    }
};
exports.AiKnowledgeController = AiKnowledgeController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AiKnowledgeController.prototype, "list", null);
__decorate([
    (0, common_1.Post)('upload'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        limits: { fileSize: 10 * 1024 * 1024 },
    })),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiOperation)({ summary: 'Upload a knowledge document for review' }),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, knowledge_document_dto_1.CreateKnowledgeDocumentDto, Object]),
    __metadata("design:returntype", Promise)
], AiKnowledgeController.prototype, "upload", null);
__decorate([
    (0, common_1.Get)(':id/preview'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AiKnowledgeController.prototype, "preview", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AiKnowledgeController.prototype, "getOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, knowledge_document_dto_1.UpdateKnowledgeDocumentDto]),
    __metadata("design:returntype", Promise)
], AiKnowledgeController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/process'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AiKnowledgeController.prototype, "process", null);
__decorate([
    (0, common_1.Post)(':id/retry'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AiKnowledgeController.prototype, "retry", null);
__decorate([
    (0, common_1.Post)(':id/publish'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AiKnowledgeController.prototype, "publish", null);
__decorate([
    (0, common_1.Post)(':id/archive'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AiKnowledgeController.prototype, "archive", null);
exports.AiKnowledgeController = AiKnowledgeController = __decorate([
    (0, swagger_1.ApiTags)('Admin AI Knowledge'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt'), admin_roles_guard_1.AdminRolesGuard),
    (0, common_1.Controller)('api/v1/admin/ai/knowledge'),
    __metadata("design:paramtypes", [ai_knowledge_service_1.AiKnowledgeService])
], AiKnowledgeController);
//# sourceMappingURL=ai-knowledge.controller.js.map