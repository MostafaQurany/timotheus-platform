"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const events_service_1 = require("./events.service");
const event_status_enum_1 = require("../entities/event-status.enum");
const event_coverage_media_entity_1 = require("../entities/event-coverage-media.entity");
describe('EventsService', () => {
    let service;
    let events;
    let coverages;
    let media;
    let storage;
    beforeEach(() => {
        events = {
            create: jest.fn((value) => value),
            save: jest.fn(async (value) => value),
            findOne: jest.fn(),
            findAndCount: jest.fn(),
            remove: jest.fn(),
        };
        coverages = {
            create: jest.fn((value) => value),
            save: jest.fn(async (value) => value),
            findOne: jest.fn(),
            findAndCount: jest.fn(),
        };
        media = {
            find: jest.fn(async () => []),
            findOne: jest.fn(async () => null),
            count: jest.fn(async () => 0),
            create: jest.fn((value) => value),
            save: jest.fn(async (value) => value),
        };
        storage = {
            save: jest.fn(),
            removeByUrl: jest.fn(),
            validateUploadedMediaUrl: jest.fn(async () => ({
                mediaType: event_coverage_media_entity_1.EventCoverageMediaType.IMAGE,
                mediaUrl: 'https://api.example.test/api/v1/events-media/00000000-0000-0000-0000-000000000000.jpg',
            })),
            getStoredFilePath: jest.fn(() => 'E:\\events-storage\\media.jpg'),
        };
        service = new events_service_1.EventsService(events, coverages, media, storage);
    });
    it('creates events as drafts and rejects an end date before the start date', async () => {
        const saved = await service.createEvent({ startAt: '2026-10-10T12:00:00Z', endAt: '2026-10-09T12:00:00Z' }, 'admin-id').catch((error) => error);
        expect(saved).toBeInstanceOf(common_1.BadRequestException);
        expect(events.save).not.toHaveBeenCalled();
        const draft = await service.createEvent({}, 'admin-id');
        expect(draft.data.status).toBe(event_status_enum_1.EventStatus.DRAFT);
        expect(draft.data.createdBy).toBe('admin-id');
    });
    it('requires complete event content and dates before publishing', async () => {
        events.findOne.mockResolvedValue({
            id: 'event-id',
            status: event_status_enum_1.EventStatus.DRAFT,
            title: { en: 'Title', ar: 'العنوان', de: 'Titel' },
            description: { en: 'Description', ar: 'الوصف', de: 'Beschreibung' },
            shortDescription: { en: 'Short', ar: 'قصير', de: 'Kurz' },
            coverImage: 'https://api.example.test/api/v1/events-media/id.jpg',
            startAt: new Date('2026-10-10T12:00:00Z'),
            endAt: new Date('2026-10-10T14:00:00Z'),
        });
        const result = await service.publishEvent('event-id');
        expect(result.data.status).toBe(event_status_enum_1.EventStatus.PUBLISHED);
        events.findOne.mockResolvedValue({
            id: 'incomplete-event',
            status: event_status_enum_1.EventStatus.DRAFT,
            title: { en: 'Title' },
        });
        await expect(service.publishEvent('incomplete-event')).rejects.toBeInstanceOf(common_1.BadRequestException);
    });
    it('requires a title and at least one media item before publishing a coverage', async () => {
        coverages.findOne.mockResolvedValue({
            id: 'coverage-id',
            status: event_status_enum_1.EventStatus.DRAFT,
            title: { en: 'Title', ar: 'العنوان', de: 'Titel' },
        });
        await expect(service.publishCoverage('coverage-id')).rejects.toBeInstanceOf(common_1.BadRequestException);
        media.find.mockResolvedValue([
            { coverageId: 'coverage-id', mediaType: event_coverage_media_entity_1.EventCoverageMediaType.IMAGE },
        ]);
        const result = await service.publishCoverage('coverage-id');
        expect(result.data.status).toBe(event_status_enum_1.EventStatus.PUBLISHED);
    });
    it('sorts past events newest-first and filters them by end date', async () => {
        events.findAndCount.mockResolvedValue([[], 0]);
        await service.findAdminEvents({ page: 1, limit: 10, type: 'past', lang: 'en' });
        const [options] = events.findAndCount.mock.calls[0];
        expect(options.where.endAt).toBeDefined();
        expect(options.order.startAt).toBe('DESC');
    });
    it('shows draft event relationships only in admin coverage responses', async () => {
        const coverage = {
            id: 'coverage-id',
            status: event_status_enum_1.EventStatus.PUBLISHED,
            eventId: 'draft-event',
            event: {
                id: 'draft-event',
                status: event_status_enum_1.EventStatus.DRAFT,
                title: { en: 'Draft event', ar: 'فعالية مسودة', de: 'Entwurf' },
                startAt: new Date('2026-10-10T12:00:00Z'),
                endAt: new Date('2026-10-10T14:00:00Z'),
            },
            media: [],
        };
        coverages.findAndCount.mockResolvedValue([[coverage], 1]);
        const query = { page: 1, limit: 10 };
        const adminResponse = await service.findAdminCoverages(query);
        const publicResponse = await service.findPublicCoverages(query);
        expect(adminResponse.data.items[0].event).toEqual({
            id: 'draft-event',
            title: coverage.event.title,
            startAt: coverage.event.startAt,
            endAt: coverage.event.endAt,
        });
        expect(publicResponse.data.items[0].event).toBeNull();
    });
    it('attaches only media previously uploaded into the private events store', async () => {
        coverages.findOne.mockResolvedValue({
            id: 'coverage-id',
            status: event_status_enum_1.EventStatus.DRAFT,
        });
        const result = await service.addCoverageMedia('coverage-id', undefined, {
            mediaUrl: 'https://api.example.test/api/v1/events-media/00000000-0000-0000-0000-000000000000.jpg',
            sortOrder: 3,
        });
        expect(storage.validateUploadedMediaUrl).toHaveBeenCalled();
        expect(result.data.mediaType).toBe(event_coverage_media_entity_1.EventCoverageMediaType.IMAGE);
        expect(result.data.sortOrder).toBe(3);
        expect(storage.save).not.toHaveBeenCalled();
    });
    it('returns only published media and rejects private media URLs', async () => {
        await expect(service.findPublishedMedia('00000000-0000-0000-0000-000000000000.jpg'))
            .rejects.toThrow('Published event media was not found');
    });
});
//# sourceMappingURL=events.service.spec.js.map