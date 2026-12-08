import { ConfigService } from '@nestjs/config';
import { WhatsappProvider, WhatsappTextRequest, WhatsappTextResponse } from '../interfaces/whatsapp-provider.interface';
export declare class WhatsappCloudApiProvider implements WhatsappProvider {
    private readonly configService;
    constructor(configService: ConfigService);
    sendTextMessage(request: WhatsappTextRequest): Promise<WhatsappTextResponse>;
}
