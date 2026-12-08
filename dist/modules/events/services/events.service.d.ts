import { Repository } from 'typeorm';
import { CreateEventDto } from '../dto/create-event.dto';
import { UpdateEventDto } from '../dto/update-event.dto';
import { EventQueryDto } from '../dto/event-query.dto';
import { CoverageQueryDto } from '../dto/coverage-query.dto';
import { CreateEventCoverageDto } from '../dto/create-event-coverage.dto';
import { UpdateEventCoverageDto } from '../dto/update-event-coverage.dto';
import { AddCoverageMediaDto } from '../dto/add-coverage-media.dto';
import { UpdateCoverageMediaDto } from '../dto/update-coverage-media.dto';
import { EventCoverageEntity } from '../entities/event-coverage.entity';
import { EventCoverageMediaEntity } from '../entities/event-coverage-media.entity';
import { EventEntity } from '../entities/event.entity';
import { EventStatus } from '../entities/event-status.enum';
import { EventsMediaStorageService, UploadedEventFile } from './events-media-storage.service';
export declare class EventsService {
    private readonly eventRepository;
    private readonly coverageRepository;
    private readonly mediaRepository;
    private readonly mediaStorage;
    constructor(eventRepository: Repository<EventEntity>, coverageRepository: Repository<EventCoverageEntity>, mediaRepository: Repository<EventCoverageMediaEntity>, mediaStorage: EventsMediaStorageService);
    findPublicEvents(query: EventQueryDto): Promise<{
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
                status: EventStatus;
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
    findPublicEvent(id: string): Promise<{
        success: boolean;
        message: string;
        data: {
            coverages: {
                media: EventCoverageMediaEntity[];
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
                status: EventStatus;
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
            status: EventStatus;
            createdBy: string;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    findAdminEvents(query: EventQueryDto): Promise<{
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
                status: EventStatus;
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
    findAdminEvent(id: string): Promise<{
        success: boolean;
        message: string;
        data: EventEntity;
    }>;
    createEvent(dto: CreateEventDto, createdBy: string): Promise<{
        success: boolean;
        message: string;
        data: EventEntity;
    }>;
    updateEvent(id: string, dto: UpdateEventDto): Promise<{
        success: boolean;
        message: string;
        data: EventEntity;
    }>;
    publishEvent(id: string): Promise<{
        success: boolean;
        message: string;
        data: EventEntity;
    }>;
    unpublishEvent(id: string): Promise<{
        success: boolean;
        message: string;
        data: EventEntity;
    }>;
    removeEvent(id: string): Promise<{
        success: boolean;
        message: string;
    }>;
    findPublicCoverages(query: CoverageQueryDto): Promise<{
        success: boolean;
        message: string;
        data: {
            items: {
                media?: EventCoverageMediaEntity[];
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
                status: EventStatus;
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
    findPublicCoverage(id: string): Promise<{
        success: boolean;
        message: string;
        data: {
            media?: EventCoverageMediaEntity[];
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
            status: EventStatus;
            createdBy: string;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    findAdminCoverages(query: CoverageQueryDto): Promise<{
        success: boolean;
        message: string;
        data: {
            items: {
                media?: EventCoverageMediaEntity[];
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
                status: EventStatus;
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
    findAdminCoverage(id: string): Promise<{
        success: boolean;
        message: string;
        data: {
            media?: EventCoverageMediaEntity[];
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
            status: EventStatus;
            createdBy: string;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    createCoverage(dto: CreateEventCoverageDto, createdBy: string): Promise<{
        success: boolean;
        message: string;
        data: EventCoverageEntity;
    }>;
    updateCoverage(id: string, dto: UpdateEventCoverageDto): Promise<{
        success: boolean;
        message: string;
        data: EventCoverageEntity;
    }>;
    publishCoverage(id: string): Promise<{
        success: boolean;
        message: string;
        data: EventCoverageEntity;
    }>;
    unpublishCoverage(id: string): Promise<{
        success: boolean;
        message: string;
        data: EventCoverageEntity;
    }>;
    removeCoverage(id: string): Promise<{
        success: boolean;
        message: string;
    }>;
    addCoverageMedia(id: string, file: UploadedEventFile | undefined, dto: AddCoverageMediaDto): Promise<{
        success: boolean;
        message: string;
        data: EventCoverageMediaEntity;
    }>;
    updateCoverageMedia(coverageId: string, mediaId: string, dto: UpdateCoverageMediaDto): Promise<{
        success: boolean;
        message: string;
        data: EventCoverageMediaEntity;
    }>;
    removeCoverageMedia(coverageId: string, mediaId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    findPublishedMedia(filename: string): Promise<{
        path: string;
    }>;
    private findEvent;
    private findCoverage;
    private parseDate;
    private validateDateRange;
    private validatePublishableEvent;
    private validatePublishableCoverage;
    private requireLocalized;
    private listResponse;
    private coverageListResponse;
    private pagination;
    private toEventResponse;
    private toCoverageResponse;
}
