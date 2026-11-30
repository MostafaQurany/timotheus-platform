export interface WhatsappTextRequest {
  recipient: string;
  text: string;
}

export interface WhatsappTextResponse {
  messageId: string;
}

export interface WhatsappProvider {
  sendTextMessage(request: WhatsappTextRequest): Promise<WhatsappTextResponse>;
}

export class WhatsappProviderNotConfiguredError extends Error {
  readonly code = 'WHATSAPP_PROVIDER_NOT_CONFIGURED';

  constructor() {
    super('WhatsApp Cloud API is not configured');
    this.name = 'WhatsappProviderNotConfiguredError';
  }
}
