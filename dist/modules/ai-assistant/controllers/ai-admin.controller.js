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
exports.AiAdminController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const swagger_1 = require("@nestjs/swagger");
const admin_roles_guard_1 = require("../../../common/guards/admin-roles.guard");
const ai_conversation_filters_dto_1 = require("../dto/ai-conversation-filters.dto");
const update_ai_configuration_dto_1 = require("../dto/update-ai-configuration.dto");
const ai_assistant_service_1 = require("../services/ai-assistant.service");
let AiAdminController = class AiAdminController {
    constructor(aiAssistantService) {
        this.aiAssistantService = aiAssistantService;
    }
    async getOverview() {
        return {
            success: true,
            data: await this.aiAssistantService.getAdminOverview(),
        };
    }
    async getConfiguration() {
        const configuration = await this.aiAssistantService.getConfiguration();
        return {
            success: true,
            data: {
                aiEnabled: configuration.aiEnabled,
                generationProvider: configuration.generationProvider,
                generationModel: configuration.generationModel,
                embeddingProvider: configuration.embeddingProvider,
                embeddingModel: configuration.embeddingModel,
                defaultLanguage: configuration.defaultLanguage,
                maxOutputTokens: configuration.maxOutputTokens,
                ragTopK: configuration.ragTopK,
                similarityThreshold: configuration.similarityThreshold,
                maxMessageLength: configuration.maxMessageLength,
                maxRequestsPerUser: configuration.maxRequestsPerUser,
                whatsappEnabled: configuration.whatsappEnabled,
                academyWhatsappNumber: configuration.academyWhatsappNumber,
                generationCredentialConfigured: Boolean(process.env.AI_GENERATION_API_KEY?.trim()),
                embeddingCredentialConfigured: Boolean(process.env.AI_EMBEDDING_API_KEY?.trim()),
            },
        };
    }
    async updateConfiguration(dto) {
        const configuration = await this.aiAssistantService.updateConfiguration(dto);
        return {
            success: true,
            data: {
                aiEnabled: configuration.aiEnabled,
                generationProvider: configuration.generationProvider,
                generationModel: configuration.generationModel,
                embeddingProvider: configuration.embeddingProvider,
                embeddingModel: configuration.embeddingModel,
                defaultLanguage: configuration.defaultLanguage,
                maxOutputTokens: configuration.maxOutputTokens,
                ragTopK: configuration.ragTopK,
                similarityThreshold: configuration.similarityThreshold,
                maxMessageLength: configuration.maxMessageLength,
                maxRequestsPerUser: configuration.maxRequestsPerUser,
                whatsappEnabled: configuration.whatsappEnabled,
                academyWhatsappNumber: configuration.academyWhatsappNumber,
            },
        };
    }
    async listConversations(filters) {
        return {
            success: true,
            data: await this.aiAssistantService.listAdminConversations(filters),
        };
    }
    async getConversation(conversationId) {
        return {
            success: true,
            data: await this.aiAssistantService.getAdminConversation(conversationId),
        };
    }
    async getUsage() {
        return {
            success: true,
            data: await this.aiAssistantService.getUsageSummary(),
        };
    }
};
exports.AiAdminController = AiAdminController;
__decorate([
    (0, common_1.Get)('overview'),
    (0, swagger_1.ApiOperation)({ summary: 'Get real AI module overview metrics' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AiAdminController.prototype, "getOverview", null);
__decorate([
    (0, common_1.Get)('configuration'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AiAdminController.prototype, "getConfiguration", null);
__decorate([
    (0, common_1.Patch)('configuration'),
    (0, swagger_1.ApiOperation)({ summary: 'Update safe AI assistant settings' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [update_ai_configuration_dto_1.UpdateAiConfigurationDto]),
    __metadata("design:returntype", Promise)
], AiAdminController.prototype, "updateConfiguration", null);
__decorate([
    (0, common_1.Get)('conversations'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ai_conversation_filters_dto_1.AiConversationFiltersDto]),
    __metadata("design:returntype", Promise)
], AiAdminController.prototype, "listConversations", null);
__decorate([
    (0, common_1.Get)('conversations/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AiAdminController.prototype, "getConversation", null);
__decorate([
    (0, common_1.Get)('usage'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AiAdminController.prototype, "getUsage", null);
exports.AiAdminController = AiAdminController = __decorate([
    (0, swagger_1.ApiTags)('Admin AI Assistant'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt'), admin_roles_guard_1.AdminRolesGuard),
    (0, common_1.Controller)('api/v1/admin/ai'),
    __metadata("design:paramtypes", [ai_assistant_service_1.AiAssistantService])
], AiAdminController);
//# sourceMappingURL=ai-admin.controller.js.map