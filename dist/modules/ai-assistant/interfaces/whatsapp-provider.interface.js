"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsappProviderNotConfiguredError = void 0;
class WhatsappProviderNotConfiguredError extends Error {
    constructor() {
        super('WhatsApp Cloud API is not configured');
        this.code = 'WHATSAPP_PROVIDER_NOT_CONFIGURED';
        this.name = 'WhatsappProviderNotConfiguredError';
    }
}
exports.WhatsappProviderNotConfiguredError = WhatsappProviderNotConfiguredError;
//# sourceMappingURL=whatsapp-provider.interface.js.map