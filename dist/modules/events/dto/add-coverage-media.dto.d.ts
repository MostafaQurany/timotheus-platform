import { EventCoverageMediaType } from '../entities/event-coverage-media.entity';
export declare class AddCoverageMediaDto {
    mediaUrl?: string;
    mediaType?: EventCoverageMediaType;
    sortOrder?: number;
    thumbnailUrl?: string | null;
}
