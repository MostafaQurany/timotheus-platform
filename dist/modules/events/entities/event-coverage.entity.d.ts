import { EventEntity, EventLocalizedContent } from './event.entity';
import { EventStatus } from './event-status.enum';
import { EventCoverageMediaEntity } from './event-coverage-media.entity';
export declare class EventCoverageEntity {
    id: string;
    eventId: string | null;
    event: EventEntity | null;
    title: EventLocalizedContent;
    description: EventLocalizedContent | null;
    status: EventStatus;
    createdBy: string;
    media: EventCoverageMediaEntity[];
    createdAt: Date;
    updatedAt: Date;
}
