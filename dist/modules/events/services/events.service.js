"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const event_coverage_entity_1 = require("../entities/event-coverage.entity");
const event_coverage_media_entity_1 = require("../entities/event-coverage-media.entity");
const event_entity_1 = require("../entities/event.entity");
const event_status_enum_1 = require("../entities/event-status.enum");
const events_media_storage_service_1 = require("./events-media-storage.service");
const LANGUAGES = ['en', 'ar', 'de'];
let EventsService = class EventsService {
    constructor(eventRepository, coverageRepository, mediaRepository, mediaStorage) {
        this.eventRepository = eventRepository;
        this.coverageRepository = coverageRepository;
        this.mediaRepository = mediaRepository;
        this.mediaStorage = mediaStorage;
    }
    async findPublicEvents(query) {
        const now = new Date();
        const where = {
            status: event_status_enum_1.EventStatus.PUBLISHED,
        };
        if (query.category)
            where.category = query.category;
        if (query.type === 'upcoming')
            where.endAt = (0, typeorm_2.MoreThanOrEqual)(now);
        if (query.type === 'past')
            where.endAt = (0, typeorm_2.LessThan)(now);
        const [items, total] = await this.eventRepository.findAndCount({
            where,
            order: { startAt: query.type === 'past' ? 'DESC' : 'ASC', id: 'ASC' },
            skip: (query.page - 1) * query.limit,
            take: query.limit,
        });
        return this.listResponse('Events retrieved successfully', items, query, total);
    }
    async findPublicEvent(id) {
        const event = await this.eventRepository.findOne({
            where: { id, status: event_status_enum_1.EventStatus.PUBLISHED },
            relations: { coverages: true },
        });
        if (!event)
            throw new common_1.NotFoundException('Published event was not found');
        const coverages = (event.coverages ?? []).filter((coverage) => coverage.status === event_status_enum_1.EventStatus.PUBLISHED);
        const media = coverages.length
            ? await this.mediaRepository.find({
                where: coverages.map((coverage) => ({
                    coverageId: coverage.id,
                })),
                order: { sortOrder: 'ASC', createdAt: 'ASC' },
            })
            : [];
        return {
            success: true,
            message: 'Event retrieved successfully',
            data: {
                ...this.toEventResponse(event),
                coverages: coverages.map((coverage) => ({
                    ...this.toCoverageResponse(coverage),
                    media: media.filter((item) => item.coverageId === coverage.id),
                })),
            },
        };
    }
    async findAdminEvents(query) {
        const where = {};
        if (query.status)
            where.status = query.status;
        if (query.category)
            where.category = query.category;
        if (query.type === 'upcoming')
            where.endAt = (0, typeorm_2.MoreThanOrEqual)(new Date());
        if (query.type === 'past')
            where.endAt = (0, typeorm_2.LessThan)(new Date());
        const [items, total] = await this.eventRepository.findAndCount({
            where,
            order: { startAt: query.type === 'past' ? 'DESC' : 'ASC', id: 'ASC' },
            skip: (query.page - 1) * query.limit,
            take: query.limit,
        });
        return this.listResponse('Events retrieved successfully', items, query, total);
    }
    async findAdminEvent(id) {
        const event = await this.eventRepository.findOne({ where: { id } });
        if (!event)
            throw new common_1.NotFoundException('Event was not found');
        return { success: true, message: 'Event retrieved successfully', data: event };
    }
    async createEvent(dto, createdBy) {
        const event = this.eventRepository.create({
            title: dto.title ?? { en: '', ar: '', de: '' },
            description: dto.description ?? null,
            shortDescription: dto.shortDescription ?? null,
            coverImage: dto.coverImage ?? null,
            category: dto.category?.trim() || null,
            startAt: this.parseDate(dto.startAt),
            endAt: this.parseDate(dto.endAt),
            location: dto.location ?? null,
            registrationUrl: dto.registrationUrl ?? null,
            additionalInfo: dto.additionalInfo ?? null,
            status: event_status_enum_1.EventStatus.DRAFT,
            createdBy,
        });
        this.validateDateRange(event.startAt, event.endAt);
        const saved = await this.eventRepository.save(event);
        return { success: true, message: 'Event created successfully', data: saved };
    }
    async updateEvent(id, dto) {
        const event = await this.findEvent(id);
        if (event.status === event_status_enum_1.EventStatus.ARCHIVED) {
            throw new common_1.BadRequestException('Archived events cannot be edited');
        }
        if (dto.title !== undefined)
            event.title = { ...event.title, ...dto.title };
        if (dto.description !== undefined)
            event.description = dto.description;
        if (dto.shortDescription !== undefined)
            event.shortDescription = dto.shortDescription;
        if (dto.coverImage !== undefined)
            event.coverImage = dto.coverImage;
        if (dto.category !== undefined)
            event.category = dto.category?.trim() || null;
        if (dto.startAt !== undefined)
            event.startAt = this.parseDate(dto.startAt);
        if (dto.endAt !== undefined)
            event.endAt = this.parseDate(dto.endAt);
        if (dto.location !== undefined)
            event.location = dto.location;
        if (dto.registrationUrl !== undefined)
            event.registrationUrl = dto.registrationUrl;
        if (dto.additionalInfo !== undefined)
            event.additionalInfo = dto.additionalInfo;
        this.validateDateRange(event.startAt, event.endAt);
        if (event.status === event_status_enum_1.EventStatus.PUBLISHED)
            this.validatePublishableEvent(event);
        const saved = await this.eventRepository.save(event);
        return { success: true, message: 'Event updated successfully', data: saved };
    }
    async publishEvent(id) {
        const event = await this.findEvent(id);
        if (event.status === event_status_enum_1.EventStatus.ARCHIVED) {
            throw new common_1.BadRequestException('Archived events cannot be published');
        }
        this.validatePublishableEvent(event);
        event.status = event_status_enum_1.EventStatus.PUBLISHED;
        const saved = await this.eventRepository.save(event);
        return { success: true, message: 'Event published successfully', data: saved };
    }
    async unpublishEvent(id) {
        const event = await this.findEvent(id);
        if (event.status === event_status_enum_1.EventStatus.ARCHIVED) {
            throw new common_1.BadRequestException('Archived events cannot be unpublished');
        }
        event.status = event_status_enum_1.EventStatus.DRAFT;
        const saved = await this.eventRepository.save(event);
        return { success: true, message: 'Event unpublished successfully', data: saved };
    }
    async removeEvent(id) {
        const event = await this.findEvent(id);
        await this.eventRepository.remove(event);
        await this.mediaStorage.removeByUrl(event.coverImage);
        return { success: true, message: 'Event deleted successfully' };
    }
    async findPublicCoverages(query) {
        const where = {
            status: event_status_enum_1.EventStatus.PUBLISHED,
        };
        if (query.eventId)
            where.eventId = query.eventId;
        const [items, total] = await this.coverageRepository.findAndCount({
            where,
            relations: { event: true, media: true },
            order: { createdAt: 'DESC', id: 'ASC' },
            skip: (query.page - 1) * query.limit,
            take: query.limit,
        });
        return this.coverageListResponse('Event coverages retrieved successfully', items, query, total);
    }
    async findPublicCoverage(id) {
        const coverage = await this.coverageRepository.findOne({
            where: { id, status: event_status_enum_1.EventStatus.PUBLISHED },
            relations: { event: true, media: true },
        });
        if (!coverage)
            throw new common_1.NotFoundException('Published event coverage was not found');
        if (coverage.event && coverage.event.status !== event_status_enum_1.EventStatus.PUBLISHED) {
            coverage.event = null;
        }
        return {
            success: true,
            message: 'Event coverage retrieved successfully',
            data: this.toCoverageResponse(coverage, true),
        };
    }
    async findAdminCoverages(query) {
        const where = {};
        if (query.status)
            where.status = query.status;
        if (query.eventId)
            where.eventId = query.eventId;
        const [items, total] = await this.coverageRepository.findAndCount({
            where,
            relations: { event: true, media: true },
            order: { createdAt: 'DESC', id: 'ASC' },
            skip: (query.page - 1) * query.limit,
            take: query.limit,
        });
        return this.coverageListResponse('Event coverages retrieved successfully', items, query, total, true);
    }
    async findAdminCoverage(id) {
        const coverage = await this.findCoverage(id, true);
        return {
            success: true,
            message: 'Event coverage retrieved successfully',
            data: this.toCoverageResponse(coverage, true, true),
        };
    }
    async createCoverage(dto, createdBy) {
        if (dto.eventId)
            await this.findEvent(dto.eventId);
        const coverage = this.coverageRepository.create({
            eventId: dto.eventId ?? null,
            title: dto.title,
            description: dto.description ?? null,
            status: event_status_enum_1.EventStatus.DRAFT,
            createdBy,
        });
        const saved = await this.coverageRepository.save(coverage);
        return { success: true, message: 'Event coverage created successfully', data: saved };
    }
    async updateCoverage(id, dto) {
        const coverage = await this.findCoverage(id);
        if (coverage.status === event_status_enum_1.EventStatus.ARCHIVED) {
            throw new common_1.BadRequestException('Archived event coverages cannot be edited');
        }
        if (dto.eventId !== undefined) {
            if (dto.eventId)
                await this.findEvent(dto.eventId);
            coverage.eventId = dto.eventId;
        }
        if (dto.title !== undefined)
            coverage.title = { ...coverage.title, ...dto.title };
        if (dto.description !== undefined)
            coverage.description = dto.description;
        if (coverage.status === event_status_enum_1.EventStatus.PUBLISHED) {
            this.validatePublishableCoverage(coverage, await this.mediaRepository.find({
                where: { coverageId: id },
            }));
        }
        const saved = await this.coverageRepository.save(coverage);
        return { success: true, message: 'Event coverage updated successfully', data: saved };
    }
    async publishCoverage(id) {
        const coverage = await this.findCoverage(id);
        if (coverage.status === event_status_enum_1.EventStatus.ARCHIVED) {
            throw new common_1.BadRequestException('Archived event coverages cannot be published');
        }
        const media = await this.mediaRepository.find({ where: { coverageId: id } });
        this.validatePublishableCoverage(coverage, media);
        coverage.status = event_status_enum_1.EventStatus.PUBLISHED;
        const saved = await this.coverageRepository.save(coverage);
        return { success: true, message: 'Event coverage published successfully', data: saved };
    }
    async unpublishCoverage(id) {
        const coverage = await this.findCoverage(id);
        if (coverage.status === event_status_enum_1.EventStatus.ARCHIVED) {
            throw new common_1.BadRequestException('Archived event coverages cannot be unpublished');
        }
        coverage.status = event_status_enum_1.EventStatus.DRAFT;
        const saved = await this.coverageRepository.save(coverage);
        return { success: true, message: 'Event coverage unpublished successfully', data: saved };
    }
    async removeCoverage(id) {
        const coverage = await this.findCoverage(id);
        const media = await this.mediaRepository.find({ where: { coverageId: id } });
        await this.coverageRepository.remove(coverage);
        await Promise.all(media.map((item) => this.mediaStorage.removeByUrl(item.mediaUrl)));
        return { success: true, message: 'Event coverage deleted successfully' };
    }
    async addCoverageMedia(id, file, dto) {
        const coverage = await this.findCoverage(id);
        if (coverage.status === event_status_enum_1.EventStatus.ARCHIVED) {
            throw new common_1.BadRequestException('Archived event coverages cannot be edited');
        }
        let mediaType;
        let mediaUrl;
        if (file) {
            mediaType = events_media_storage_service_1.EventsMediaStorageService.coverageTypeForMime(file.mimetype);
            const stored = await this.mediaStorage.save(file, mediaType);
            mediaUrl = stored.mediaUrl;
        }
        else {
            if (!dto.mediaUrl) {
                throw new common_1.BadRequestException('A media file or uploaded mediaUrl is required');
            }
            const stored = await this.mediaStorage.validateUploadedMediaUrl(dto.mediaUrl);
            if (dto.mediaType && dto.mediaType !== stored.mediaType) {
                throw new common_1.BadRequestException('The declared media type does not match the uploaded file');
            }
            mediaType = stored.mediaType;
            mediaUrl = stored.mediaUrl;
        }
        try {
            const currentCount = await this.mediaRepository.count({ where: { coverageId: id } });
            const media = this.mediaRepository.create({
                coverageId: id,
                mediaType,
                mediaUrl,
                thumbnailUrl: dto.thumbnailUrl ?? null,
                sortOrder: dto.sortOrder ?? currentCount,
            });
            const saved = await this.mediaRepository.save(media);
            return { success: true, message: 'Coverage media uploaded successfully', data: saved };
        }
        catch (error) {
            if (file)
                await this.mediaStorage.removeByUrl(mediaUrl);
            throw error;
        }
    }
    async updateCoverageMedia(coverageId, mediaId, dto) {
        const coverage = await this.findCoverage(coverageId);
        if (coverage.status === event_status_enum_1.EventStatus.ARCHIVED) {
            throw new common_1.BadRequestException('Archived event coverages cannot be edited');
        }
        const media = await this.mediaRepository.findOne({
            where: { id: mediaId, coverageId },
        });
        if (!media)
            throw new common_1.NotFoundException('Coverage media was not found');
        if (dto.sortOrder !== undefined)
            media.sortOrder = dto.sortOrder;
        if (dto.thumbnailUrl !== undefined)
            media.thumbnailUrl = dto.thumbnailUrl;
        const saved = await this.mediaRepository.save(media);
        return { success: true, message: 'Coverage media updated successfully', data: saved };
    }
    async removeCoverageMedia(coverageId, mediaId) {
        const coverage = await this.findCoverage(coverageId);
        if (coverage.status === event_status_enum_1.EventStatus.ARCHIVED) {
            throw new common_1.BadRequestException('Archived event coverages cannot be edited');
        }
        const media = await this.mediaRepository.findOne({
            where: { id: mediaId, coverageId },
        });
        if (!media)
            throw new common_1.NotFoundException('Coverage media was not found');
        await this.mediaRepository.remove(media);
        await this.mediaStorage.removeByUrl(media.mediaUrl);
        return { success: true, message: 'Coverage media deleted successfully' };
    }
    async findPublishedMedia(filename) {
        const path = this.mediaStorage.getStoredFilePath(filename);
        const publicUrlSuffix = `/api/v1/events-media/${filename}`;
        const event = await this.eventRepository.findOne({
            where: { coverImage: (0, typeorm_2.Like)(`%${publicUrlSuffix}`), status: event_status_enum_1.EventStatus.PUBLISHED },
        });
        if (event)
            return { path };
        const media = await this.mediaRepository.findOne({
            where: {
                mediaUrl: (0, typeorm_2.Like)(`%${publicUrlSuffix}`),
                coverage: { status: event_status_enum_1.EventStatus.PUBLISHED },
            },
            relations: { coverage: true },
        });
        if (media)
            return { path };
        throw new common_1.NotFoundException('Published event media was not found');
    }
    async findEvent(id) {
        const event = await this.eventRepository.findOne({ where: { id } });
        if (!event)
            throw new common_1.NotFoundException('Event was not found');
        return event;
    }
    async findCoverage(id, withRelations = false) {
        const coverage = await this.coverageRepository.findOne({
            where: { id },
            ...(withRelations ? { relations: { event: true, media: true } } : {}),
        });
        if (!coverage)
            throw new common_1.NotFoundException('Event coverage was not found');
        return coverage;
    }
    parseDate(value) {
        if (value === undefined || value === null || value === '')
            return null;
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            throw new common_1.BadRequestException('Event dates must be valid ISO date-time values');
        }
        return date;
    }
    validateDateRange(startAt, endAt) {
        if (startAt && endAt && endAt.getTime() < startAt.getTime()) {
            throw new common_1.BadRequestException('Event end date cannot be before its start date');
        }
    }
    validatePublishableEvent(event) {
        this.requireLocalized(event.title, 'Event title');
        this.requireLocalized(event.shortDescription, 'Event short description');
        this.requireLocalized(event.description, 'Event description');
        if (!event.coverImage)
            throw new common_1.BadRequestException('A cover image is required before publishing');
        try {
            const coverUrl = new URL(event.coverImage);
            if (coverUrl.pathname.startsWith('/api/v1/events-media/') &&
                !/\.(jpg|png|webp)$/i.test(coverUrl.pathname)) {
                throw new common_1.BadRequestException('An uploaded event cover must be an image');
            }
        }
        catch (error) {
            if (error instanceof common_1.BadRequestException)
                throw error;
        }
        if (!event.startAt || !event.endAt) {
            throw new common_1.BadRequestException('Event start and end dates are required before publishing');
        }
        this.validateDateRange(event.startAt, event.endAt);
    }
    validatePublishableCoverage(coverage, media) {
        this.requireLocalized(coverage.title, 'Coverage title');
        if (!media.length) {
            throw new common_1.BadRequestException('At least one media item is required before publishing coverage');
        }
    }
    requireLocalized(value, label) {
        if (!value || LANGUAGES.some((language) => !value[language]?.trim())) {
            throw new common_1.BadRequestException(`${label} must be provided in English, Arabic, and German`);
        }
    }
    listResponse(message, items, query, total) {
        return {
            success: true,
            message,
            data: {
                items: items.map((item) => this.toEventResponse(item)),
                pagination: this.pagination(query, total),
            },
        };
    }
    coverageListResponse(message, items, query, total, includeUnpublishedEvent = false) {
        return {
            success: true,
            message,
            data: {
                items: items.map((item) => this.toCoverageResponse(item, true, includeUnpublishedEvent)),
                pagination: this.pagination(query, total),
            },
        };
    }
    pagination(query, total) {
        return {
            page: query.page,
            limit: query.limit,
            total,
            totalPages: Math.ceil(total / query.limit),
        };
    }
    toEventResponse(event) {
        const { coverages, ...fields } = event;
        return fields;
    }
    toCoverageResponse(coverage, includeMedia = false, includeUnpublishedEvent = false) {
        const { event, media, ...fields } = coverage;
        return {
            ...fields,
            event: event &&
                (includeUnpublishedEvent || event.status === event_status_enum_1.EventStatus.PUBLISHED)
                ? { id: event.id, title: event.title, startAt: event.startAt, endAt: event.endAt }
                : null,
            ...(includeMedia
                ? { media: [...(media ?? [])].sort((a, b) => a.sortOrder - b.sortOrder) }
                : {}),
        };
    }
};
exports.EventsService = EventsService;
exports.EventsService = EventsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(event_entity_1.EventEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(event_coverage_entity_1.EventCoverageEntity)),
    __param(2, (0, typeorm_1.InjectRepository)(event_coverage_media_entity_1.EventCoverageMediaEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        events_media_storage_service_1.EventsMediaStorageService])
], EventsService);
//# sourceMappingURL=events.service.js.map