import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  WhatsappProvider,
  WhatsappProviderNotConfiguredError,
  WhatsappTextRequest,
  WhatsappTextResponse,
} from '../interfaces/whatsapp-provider.interface';

@Injectable()
export class WhatsappCloudApiProvider implements WhatsappProvider {
  constructor(private readonly configService: ConfigService) {}

  async sendTextMessage(
    request: WhatsappTextRequest,
  ): Promise<WhatsappTextResponse> {
    const phoneNumberId = this.configService
      .get<string>('WHATSAPP_PHONE_NUMBER_ID')
      ?.trim();
    const accessToken = this.configService
      .get<string>('WHATSAPP_ACCESS_TOKEN')
      ?.trim();
    const apiVersion = this.configService
      .get<string>('WHATSAPP_API_VERSION')
      ?.trim();
    if (
      !phoneNumberId ||
      !accessToken ||
      !apiVersion ||
      !/^v\d+\.\d+$/.test(apiVersion)
    ) {
      throw new WhatsappProviderNotConfiguredError();
    }

    const response = await fetch(
      `https://graph.facebook.com/${apiVersion}/${encodeURIComponent(phoneNumberId)}/messages`,
      {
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
      },
    );
    if (!response.ok) {
      throw new Error(`WHATSAPP_DELIVERY_FAILED_${response.status}`);
    }
    const result: unknown = await response.json();
    if (
      typeof result !== 'object' ||
      result === null ||
      !('messages' in result) ||
      !Array.isArray(result.messages) ||
      typeof result.messages[0]?.id !== 'string'
    ) {
      throw new Error('WHATSAPP_INVALID_PROVIDER_RESPONSE');
    }
    return { messageId: result.messages[0].id };
  }
}
