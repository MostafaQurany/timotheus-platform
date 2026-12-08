import { EventQueryDto } from '../dto/event-query.dto';
import { EventsService } from '../services/events.service';
export declare class EventsController {
    private readonly eventsService;
    constructor(eventsService: EventsService);
    findPublished(query: EventQueryDto): Promise<{
        success: boolean;
        message: string;
        data: {
            items: {
                id: string;
                title: import("../entities/event.entity").EventLocalizedContent;
                description: import("../entities/event.entity").EventLocalizedContent | null;
                shortDescription: import("../entities/event.entity").EventLocalizedContent | null;
                coverImage: string | null;
                category: string | null;
                startAt: Date | null;
                endAt: Date | null;
                location: import("../entities/event.entity").EventLocalizedContent | null;
                registrationUrl: string | null;
                additionalInfo: import("../entities/event.entity").EventLocalizedContent | null;
                status: import("../entities/event-status.enum").EventStatus;
                createdBy: string;
                createdAt: Date;
                updatedAt: Date;
            }[];
            pagination: {
                page: number;
                limit: number;
                total: number;
                totalPages: number;
            };
        };
    }>;
    findUpcoming(query: EventQueryDto): Promise<{
        success: boolean;
        message: string;
        data: {
            items: {
                id: string;
                title: import("../entities/event.entity").EventLocalizedContent;
                description: import("../entities/event.entity").EventLocalizedContent | null;
                shortDescription: import("../entities/event.entity").EventLocalizedContent | null;
                coverImage: string | null;
                category: string | null;
                startAt: Date | null;
                endAt: Date | null;
                location: import("../entities/event.entity").EventLocalizedContent | null;
                registrationUrl: string | null;
                additionalInfo: import("../entities/event.entity").EventLocalizedContent | null;
                status: import("../entities/event-status.enum").EventStatus;
                createdBy: string;
                createdAt: Date;
                updatedAt: Date;
            }[];
            pagination: {
                page: number;
                limit: number;
                total: number;
                totalPages: number;
            };
        };
    }>;
    findPast(query: EventQueryDto): Promise<{
        success: boolean;
        message: string;
        data: {
            items: {
                id: string;
                title: import("../entities/event.entity").EventLocalizedContent;
                description: import("../entities/event.entity").EventLocalizedContent | null;
                shortDescription: import("../entities/event.entity").EventLocalizedContent | null;
                coverImage: string | null;
                category: string | null;
                startAt: Date | null;
                endAt: Date | null;
                location: import("../entities/event.entity").EventLocalizedContent | null;
                registrationUrl: string | null;
                additionalInfo: import("../entities/event.entity").EventLocalizedContent | null;
                status: import("../entities/event-status.enum").EventStatus;
                createdBy: string;
                createdAt: Date;
                updatedAt: Date;
            }[];
            pagination: {
                page: number;
                limit: number;
                total: number;
                totalPages: number;
            };
        };
    }>;
    findOne(id: string): Promise<{
        success: boolean;
        message: string;
        data: {
            coverages: {
                media: import("../entities/event-coverage-media.entity").EventCoverageMediaEntity[];
                event: {
                    id: string;
                    title: import("../entities/event.entity").EventLocalizedContent;
                    startAt: Date;
                    endAt: Date;
                };
                id: string;
                eventId: string | null;
                title: import("../entities/event.entity").EventLocalizedContent;
                description: import("../entities/event.entity").EventLocalizedContent | null;
                status: import("../entities/event-status.enum").EventStatus;
                createdBy: string;
                createdAt: Date;
                updatedAt: Date;
            }[];
            id: string;
            title: import("../entities/event.entity").EventLocalizedContent;
            description: import("../entities/event.entity").EventLocalizedContent | null;
            shortDescription: import("../entities/event.entity").EventLocalizedContent | null;
            coverImage: string | null;
            category: string | null;
            startAt: Date | null;
            endAt: Date | null;
            location: import("../entities/event.entity").EventLocalizedContent | null;
            registrationUrl: string | null;
            additionalInfo: import("../entities/event.entity").EventLocalizedContent | null;
            status: import("../entities/event-status.enum").EventStatus;
            createdBy: string;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
}
