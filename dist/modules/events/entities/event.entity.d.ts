import { EventCoverageEntity } from './event-coverage.entity';
import { EventStatus } from './event-status.enum';
export { EventStatus } from './event-status.enum';
export type EventLocalizedContent = {
    en?: string;
    ar?: string;
    de?: string;
};
export declare class EventEntity {
    id: string;
    title: EventLocalizedContent;
    description: EventLocalizedContent | null;
    shortDescription: EventLocalizedContent | null;
    coverImage: string | null;
    category: string | null;
    startAt: Date | null;
    endAt: Date | null;
    location: EventLocalizedContent | null;
    registrationUrl: string | null;
    additionalInfo: EventLocalizedContent | null;
    status: EventStatus;
    createdBy: string;
    coverages: EventCoverageEntity[];
    createdAt: Date;
    updatedAt: Date;
}
