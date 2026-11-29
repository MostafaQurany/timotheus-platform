import { ConfigService } from '@nestjs/config';
type LighthouseImageFile = {
    mimetype: string;
    buffer: Buffer;
};
export declare class LighthouseImageStorageService {
    private readonly configService;
    constructor(configService: ConfigService);
    static supportsImageType(mimetype: string): any;
    save(file: LighthouseImageFile): Promise<{
        imageUrl: string;
    }>;
    private hasValidSignature;
}
export {};
