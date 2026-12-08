import { ConfigService } from '@nestjs/config';
import { EventCoverageMediaType } from '../entities/event-coverage-media.entity';
export type UploadedEventFile = {
    mimetype: string;
    buffer: Buffer;
};
export declare class EventsMediaStorageService {
    private readonly configService;
    constructor(configService: ConfigService);
    static supportsCoverType(mimetype: string): any;
    static supportsCoverageType(mimetype: string): any;
    static coverageTypeForMime(mimetype: string): EventCoverageMediaType;
    save(file: UploadedEventFile, mediaType: EventCoverageMediaType | 'cover'): Promise<{
        filename: string;
        mediaUrl: string;
    }>;
    validateUploadedMediaUrl(url: string): Promise<{
        filename: string;
        mediaType: EventCoverageMediaType;
        mediaUrl: string;
    }>;
    getStoredFilePath(filename: string): string;
    removeByUrl(url: string | null | undefined): Promise<void>;
    private getStorageDirectory;
    private urlForFilename;
    private hasValidSignature;
}
