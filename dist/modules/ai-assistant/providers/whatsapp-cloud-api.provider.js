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
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsappCloudApiProvider = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const whatsapp_provider_interface_1 = require("../interfaces/whatsapp-provider.interface");
let WhatsappCloudApiProvider = class WhatsappCloudApiProvider {
    constructor(configService) {
        this.configService = configService;
    }
    async sendTextMessage(request) {
        const phoneNumberId = this.configService
            .get('WHATSAPP_PHONE_NUMBER_ID')
            ?.trim();
        const accessToken = this.configService
            .get('WHATSAPP_ACCESS_TOKEN')
            ?.trim();
        const apiVersion = this.configService
            .get('WHATSAPP_API_VERSION')
            ?.trim();
        if (!phoneNumberId ||
            !accessToken ||
            !apiVersion ||
            !/^v\d+\.\d+$/.test(apiVersion)) {
            throw new whatsapp_provider_interface_1.WhatsappProviderNotConfiguredError();
        }
        const response = await fetch(`https://graph.facebook.com/${apiVersion}/${encodeURIComponent(phoneNumberId)}/messages`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                messaging_product: 'whatsapp',
                recipient_type: 'individual',
                to: request.recipient,
                type: 'text',
                text: { body: request.text },
            }),
            signal: AbortSignal.timeout(10_000),
        });
        if (!response.ok) {
            throw new Error(`WHATSAPP_DELIVERY_FAILED_${response.status}`);
        }
        const result = await response.json();
        if (typeof result !== 'object' ||
            result === null ||
            !('messages' in result) ||
            !Array.isArray(result.messages) ||
            typeof result.messages[0]?.id !== 'string') {
            throw new Error('WHATSAPP_INVALID_PROVIDER_RESPONSE');
        }
        return { messageId: result.messages[0].id };
    }
};
exports.WhatsappCloudApiProvider = WhatsappCloudApiProvider;
exports.WhatsappCloudApiProvider = WhatsappCloudApiProvider = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], WhatsappCloudApiProvider);
//# sourceMappingURL=whatsapp-cloud-api.provider.js.map