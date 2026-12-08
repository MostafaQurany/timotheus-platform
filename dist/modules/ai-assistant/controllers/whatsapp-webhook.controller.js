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
exports.AdminWhatsappController = exports.WhatsappWebhookController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const swagger_1 = require("@nestjs/swagger");
const admin_roles_guard_1 = require("../../../common/guards/admin-roles.guard");
const ai_whatsapp_service_1 = require("../services/ai-whatsapp.service");
let WhatsappWebhookController = class WhatsappWebhookController {
    constructor(whatsappService) {
        this.whatsappService = whatsappService;
    }
    verify(mode, token, challenge) {
        return this.whatsappService.verifyWebhook(mode, token, challenge);
    }
    async receive(request, signature) {
        if (!this.whatsappService.verifySignature(request.rawBody, signature)) {
            throw new common_1.ForbiddenException({
                success: false,
                code: 'WHATSAPP_INVALID_SIGNATURE',
            });
        }
        return {
            success: true,
            data: await this.whatsappService.receiveWebhook(request.body),
        };
    }
};
exports.WhatsappWebhookController = WhatsappWebhookController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('hub.mode')),
    __param(1, (0, common_1.Query)('hub.verify_token')),
    __param(2, (0, common_1.Query)('hub.challenge')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], WhatsappWebhookController.prototype, "verify", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Headers)('x-hub-signature-256')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], WhatsappWebhookController.prototype, "receive", null);
exports.WhatsappWebhookController = WhatsappWebhookController = __decorate([
    (0, swagger_1.ApiTags)('WhatsApp Webhook'),
    (0, common_1.Controller)('webhooks/whatsapp'),
    __metadata("design:paramtypes", [ai_whatsapp_service_1.AiWhatsappService])
], WhatsappWebhookController);
let AdminWhatsappController = class AdminWhatsappController {
    constructor(whatsappService) {
        this.whatsappService = whatsappService;
    }
    async getStatus() {
        return {
            success: true,
            data: await this.whatsappService.getAdminStatus(),
        };
    }
    async retryEvent(id) {
        const event = await this.whatsappService.retryEvent(id);
        if (!event) {
            throw new common_1.ServiceUnavailableException('Webhook retry did not persist a status');
        }
        return { success: true, data: event };
    }
};
exports.AdminWhatsappController = AdminWhatsappController;
__decorate([
    (0, common_1.Get)('status'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminWhatsappController.prototype, "getStatus", null);
__decorate([
    (0, common_1.Post)('events/:id/retry'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminWhatsappController.prototype, "retryEvent", null);
exports.AdminWhatsappController = AdminWhatsappController = __decorate([
    (0, swagger_1.ApiTags)('Admin AI WhatsApp'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt'), admin_roles_guard_1.AdminRolesGuard),
    (0, common_1.Controller)('api/v1/admin/ai/whatsapp'),
    __metadata("design:paramtypes", [ai_whatsapp_service_1.AiWhatsappService])
], AdminWhatsappController);
//# sourceMappingURL=whatsapp-webhook.controller.js.map