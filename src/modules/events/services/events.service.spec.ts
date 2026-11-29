import { BadRequestException } from '@nestjs/common';
import { EventsService } from './events.service';
import { EventStatus } from '../entities/event.entity';
import { EventCoverageMediaType } from '../entities/event-coverage-media.entity';

describe('EventsService', () => {
  let service: EventsService;
  let events: any;
  let coverages: any;
  let media: any;
  let storage: any;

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
      count: jest.fn(async () => 0),
      create: jest.fn((value) => value),
      save: jest.fn(async (value) => value),
    };
    storage = {
      save: jest.fn(),
      removeByUrl: jest.fn(),
      getStoredFilePath: jest.fn(() => 'E:\\events-storage\\media.jpg'),
    };
    service = new EventsService(events, coverages, media, storage);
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
      category: 'conference',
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

  it('returns only published media and rejects private media URLs', async () => {
    await expect(service.findPublishedMedia('00000000-0000-0000-0000-000000000000.jpg'))
      .rejects.toThrow('Published event media was not found');
  });
});
