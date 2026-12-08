import { AdminRequest } from '../../admin/types/admin-request.type';
import { CreateEventDto } from '../dto/create-event.dto';
import { EventQueryDto } from '../dto/event-query.dto';
import { UpdateEventDto } from '../dto/update-event.dto';
import { EventsMediaStorageService } from '../services/events-media-storage.service';
import { EventsService } from '../services/events.service';
export declare class AdminEventsController {
    private readonly eventsService;
    private readonly mediaStorage;
    constructor(eventsService: EventsService, mediaStorage: EventsMediaStorageService);
    findAll(query: EventQueryDto): Promise<{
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
        data: import("../entities/event.entity").EventEntity;
    }>;
    create(dto: CreateEventDto, request: AdminRequest): Promise<{
        success: boolean;
        message: string;
        data: import("../entities/event.entity").EventEntity;
    }>;
    uploadMedia(file: {
        mimetype: string;
        buffer: Buffer;
    } | undefined): Promise<{
        mediaUrl: string;
        thumbnailUrl: any;
    }>;
    uploadCover(file: {
        mimetype: string;
        buffer: Buffer;
    } | undefined): Promise<{
        success: boolean;
        message: string;
        data: {
            coverImage: string;
        };
    }>;
    update(id: string, dto: UpdateEventDto): Promise<{
        success: boolean;
        message: string;
        data: import("../entities/event.entity").EventEntity;
    }>;
    publish(id: string): Promise<{
        success: boolean;
        message: string;
        data: import("../entities/event.entity").EventEntity;
    }>;
    unpublish(id: string): Promise<{
        success: boolean;
        message: string;
        data: import("../entities/event.entity").EventEntity;
    }>;
    remove(id: string): Promise<{
        success: boolean;
        message: string;
    }>;
}
