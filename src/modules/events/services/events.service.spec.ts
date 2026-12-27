import { BadRequestException } from '@nestjs/common';
import { EventsService } from './events.service';
import { EventStatus } from '../entities/event-status.enum';
import { EventCoverageMediaType } from '../entities/event-coverage-media.entity';

describe('EventsService', () => {
  let service: EventsService;
  let events: any;
  let coverages: any;
  let media: any;
  let homeVideo: any;
  let storage: any;

  beforeEach(() => {
    events = {
      create: jest.fn((value) => value),
      save: jest.fn(async (value) => value),
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      remove: jest.fn(),
      query: jest.fn(async () => []),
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
    homeVideo = { findOne: jest.fn(async () => null) };
    storage = {
      save: jest.fn(),
      removeByUrl: jest.fn(),
      validateUploadedMediaUrl: jest.fn(async () => ({
        mediaType: EventCoverageMediaType.IMAGE,
        mediaUrl: 'https://api.example.test/api/v1/events-media/00000000-0000-0000-0000-000000000000.jpg',
      })),
      getStoredFilePath: jest.fn(() => 'E:\\events-storage\\media.jpg'),
    };
    service = new EventsService(events, coverages, media, homeVideo, storage);
  });

  it('creates events as drafts and rejects an end date before the start date', async () => {
    const saved = await service.createEvent(
      { startAt: '2026-10-10T12:00:00Z', endAt: '2026-10-09T12:00:00Z' },
      'admin-id',
    ).catch((error) => error);

    expect(saved).toBeInstanceOf(BadRequestException);
    expect(events.save).not.toHaveBeenCalled();

    const draft = await service.createEvent({}, 'admin-id');
    expect(draft.data.status).toBe(EventStatus.DRAFT);
    expect(draft.data.createdBy).toBe('admin-id');
  });

  it('requires complete event content and dates before publishing', async () => {
    events.findOne.mockResolvedValue({
      id: 'event-id',
      status: EventStatus.DRAFT,
      title: { en: 'Title', ar: 'العنوان', de: 'Titel' },
      description: { en: 'Description', ar: 'الوصف', de: 'Beschreibung' },
      shortDescription: { en: 'Short', ar: 'قصير', de: 'Kurz' },
      coverImage: 'https://api.example.test/api/v1/events-media/id.jpg',
      startAt: new Date('2026-10-10T12:00:00Z'),
      endAt: new Date('2026-10-10T14:00:00Z'),
    });

    const result = await service.publishEvent('event-id');
    expect(result.data.status).toBe(EventStatus.PUBLISHED);

    events.findOne.mockResolvedValue({
      id: 'incomplete-event',
      status: EventStatus.DRAFT,
      title: { en: 'Title' },
    });
    await expect(service.publishEvent('incomplete-event')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('requires a title and at least one media item before publishing a coverage', async () => {
    coverages.findOne.mockResolvedValue({
      id: 'coverage-id',
      status: EventStatus.DRAFT,
      title: { en: 'Title', ar: 'العنوان', de: 'Titel' },
    });
    await expect(service.publishCoverage('coverage-id')).rejects.toBeInstanceOf(
      BadRequestException,
    );

    media.find.mockResolvedValue([
      { coverageId: 'coverage-id', mediaType: EventCoverageMediaType.IMAGE },
    ]);
    const result = await service.publishCoverage('coverage-id');
    expect(result.data.status).toBe(EventStatus.PUBLISHED);
  });

  it('sorts past events newest-first and filters them by end date', async () => {
    events.findAndCount.mockResolvedValue([[], 0]);

    await service.findAdminEvents({ page: 1, limit: 10, type: 'past', lang: 'en' });

    const [options] = events.findAndCount.mock.calls[0];
    expect(options.where.endAt).toBeDefined();
    expect(options.order.startAt).toBe('DESC');
  });

  it('gives the app a short description for events imported without one', async () => {
    const title = { en: 'Title', ar: 'العنوان', de: 'Titel' };
    const long = `**Start** your\n\njourney ${'with us '.repeat(40)}`;
    const written = { en: 'Written', ar: 'مكتوب', de: 'Kurz' };
    events.findAndCount.mockResolvedValue([[
      { id: 'imported', title, description: { en: long, ar: 'وصف', de: 'Text' }, shortDescription: null },
      { id: 'bare', title, description: null, shortDescription: { en: ' ', ar: '', de: '' } },
      { id: 'complete', title, description: { en: 'Text' }, shortDescription: written },
    ], 3]);

    const [imported, bare, complete] = (await service.findPublicEvents({ page: 1, limit: 10, type: 'all', lang: 'en' })).data.items;
    expect(imported.shortDescription?.en).toMatch(/^Start your journey with us .*…$/);
    expect(imported.shortDescription?.en?.length).toBeLessThanOrEqual(161);
    expect(imported.shortDescription?.ar).toBe('وصف');
    expect(imported.description?.en).toBe(long);
    expect(bare).toMatchObject({ description: title, shortDescription: title });
    expect(complete.shortDescription).toBe(written);
  });

  it('lists one channel plus events hidden everywhere', async () => {
    events.findAndCount.mockResolvedValue([[], 0]);

    await service.findAdminEvents({ page: 1, limit: 10, type: 'all', lang: 'en', status: 'draft', channel: 'mobile' });

    expect(events.findAndCount.mock.calls[0][0].where).toEqual([
      { status: 'draft', visibleOnMobile: true },
      { status: 'draft', visibleOnWebsite: false, visibleOnMobile: false },
    ]);
  });

  it('shows draft event relationships only in admin coverage responses', async () => {
    const coverage = {
      id: 'coverage-id',
      status: EventStatus.PUBLISHED,
      eventId: 'draft-event',
      event: {
        id: 'draft-event',
        status: EventStatus.DRAFT,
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
      status: EventStatus.DRAFT,
    });

    const result = await service.addCoverageMedia('coverage-id', undefined, {
      mediaUrl: 'https://api.example.test/api/v1/events-media/00000000-0000-0000-0000-000000000000.jpg',
      sortOrder: 3,
    });

    expect(storage.validateUploadedMediaUrl).toHaveBeenCalled();
    expect(result.data.mediaType).toBe(EventCoverageMediaType.IMAGE);
    expect(result.data.sortOrder).toBe(3);
    expect(storage.save).not.toHaveBeenCalled();
  });

  it('returns only published media and rejects private media URLs', async () => {
    await expect(service.findPublishedMedia('00000000-0000-0000-0000-000000000000.jpg'))
      .rejects.toThrow('Published event media was not found');
  });

  it('serves the promo video of the app home screen', async () => {
    homeVideo.findOne.mockResolvedValue({ id: 'academy-promo' });
    await expect(service.findPublishedMedia('00000000-0000-0000-0000-000000000000.mp4')).resolves.toHaveProperty('path');
  });

  it('keeps the picture of a deleted event while the website uses the file', async () => {
    const coverImage = 'https://api.example.test/api/v1/events-media/00000000-0000-0000-0000-000000000000.jpg';
    events.findOne.mockResolvedValue({ id: 'event-1', coverImage });
    events.query.mockResolvedValueOnce([{ filename: 'x' }]);
    await service.removeEvent('event-1');
    expect(storage.removeByUrl).not.toHaveBeenCalled();
    await service.removeEvent('event-1');
    expect(storage.removeByUrl).toHaveBeenCalledWith(coverImage);
  });
});
