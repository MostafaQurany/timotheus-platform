import { EventCoverageEntity } from './event-coverage.entity';
export declare enum EventCoverageMediaType {
    IMAGE = "image",
    VIDEO = "video"
}
export declare class EventCoverageMediaEntity {
    id: string;
    coverageId: string;
    coverage: EventCoverageEntity;
    mediaType: EventCoverageMediaType;
    mediaUrl: string;
    thumbnailUrl: string | null;
    sortOrder: number;
    createdAt: Date;
}
