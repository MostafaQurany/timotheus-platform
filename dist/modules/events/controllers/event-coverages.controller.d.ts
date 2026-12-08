import { CoverageQueryDto } from '../dto/coverage-query.dto';
import { EventsService } from '../services/events.service';
export declare class EventCoveragesController {
    private readonly eventsService;
    constructor(eventsService: EventsService);
    findPublished(query: CoverageQueryDto): Promise<{
        success: boolean;
        message: string;
        data: {
            items: {
                media?: import("../entities/event-coverage-media.entity").EventCoverageMediaEntity[];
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
            media?: import("../entities/event-coverage-media.entity").EventCoverageMediaEntity[];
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
        };
    }>;
}
