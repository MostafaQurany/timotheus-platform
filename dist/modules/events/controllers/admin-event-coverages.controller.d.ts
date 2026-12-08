import { AdminRequest } from '../../admin/types/admin-request.type';
import { AddCoverageMediaDto } from '../dto/add-coverage-media.dto';
import { CoverageQueryDto } from '../dto/coverage-query.dto';
import { CreateEventCoverageDto } from '../dto/create-event-coverage.dto';
import { UpdateCoverageMediaDto } from '../dto/update-coverage-media.dto';
import { UpdateEventCoverageDto } from '../dto/update-event-coverage.dto';
import { EventsMediaStorageService } from '../services/events-media-storage.service';
import { EventsService } from '../services/events.service';
export declare class AdminEventCoveragesController {
    private readonly eventsService;
    private readonly mediaStorage;
    constructor(eventsService: EventsService, mediaStorage: EventsMediaStorageService);
    findAll(query: CoverageQueryDto): Promise<{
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
    create(dto: CreateEventCoverageDto, request: AdminRequest): Promise<{
        success: boolean;
        message: string;
        data: import("../entities/event-coverage.entity").EventCoverageEntity;
    }>;
    update(id: string, dto: UpdateEventCoverageDto): Promise<{
        success: boolean;
        message: string;
        data: import("../entities/event-coverage.entity").EventCoverageEntity;
    }>;
    addMedia(id: string, file: {
        mimetype: string;
        buffer: Buffer;
    } | undefined, dto?: AddCoverageMediaDto): Promise<{
        success: boolean;
        message: string;
        data: import("../entities/event-coverage-media.entity").EventCoverageMediaEntity;
    }>;
    updateMedia(id: string, mediaId: string, dto: UpdateCoverageMediaDto): Promise<{
        success: boolean;
        message: string;
        data: import("../entities/event-coverage-media.entity").EventCoverageMediaEntity;
    }>;
    removeMedia(id: string, mediaId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    publish(id: string): Promise<{
        success: boolean;
        message: string;
        data: import("../entities/event-coverage.entity").EventCoverageEntity;
    }>;
    unpublish(id: string): Promise<{
        success: boolean;
        message: string;
        data: import("../entities/event-coverage.entity").EventCoverageEntity;
    }>;
    remove(id: string): Promise<{
        success: boolean;
        message: string;
    }>;
}
