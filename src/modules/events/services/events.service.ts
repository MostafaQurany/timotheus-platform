import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { HomeFeaturedVideoEntity } from '../../home/entities/home-featured-video.entity';
import {
  FindOptionsWhere,
  LessThan,
  Like,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import { CreateEventDto } from '../dto/create-event.dto';
import { UpdateEventDto } from '../dto/update-event.dto';
import { EventQueryDto } from '../dto/event-query.dto';
import { CoverageQueryDto } from '../dto/coverage-query.dto';
import { CreateEventCoverageDto } from '../dto/create-event-coverage.dto';
import { UpdateEventCoverageDto } from '../dto/update-event-coverage.dto';
import { AddCoverageMediaDto } from '../dto/add-coverage-media.dto';
import { UpdateCoverageMediaDto } from '../dto/update-coverage-media.dto';
import { EventCoverageEntity } from '../entities/event-coverage.entity';
import {
  EventCoverageMediaEntity,
  EventCoverageMediaType,
} from '../entities/event-coverage-media.entity';
import { EventEntity, EventLocalizedContent } from '../entities/event.entity';
import { EventStatus } from '../entities/event-status.enum';
import { EventsMediaStorageService, UploadedEventFile } from './events-media-storage.service';

const LANGUAGES = ['en', 'ar', 'de'] as const;

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(EventEntity)
    private readonly eventRepository: Repository<EventEntity>,
    @InjectRepository(EventCoverageEntity)
    private readonly coverageRepository: Repository<EventCoverageEntity>,
    @InjectRepository(EventCoverageMediaEntity)
    private readonly mediaRepository: Repository<EventCoverageMediaEntity>,
    @InjectRepository(HomeFeaturedVideoEntity)
    private readonly homeVideoRepository: Repository<HomeFeaturedVideoEntity>,
    private readonly mediaStorage: EventsMediaStorageService,
  ) {}

  async findPublicEvents(query: EventQueryDto) {
    const now = new Date();
    const where: FindOptionsWhere<EventEntity> = {
      status: EventStatus.PUBLISHED,
      visibleOnMobile: true,
    };
    if (query.category) where.category = query.category;
    if (query.type === 'upcoming') where.endAt = MoreThanOrEqual(now);
    if (query.type === 'past') where.endAt = LessThan(now);
    const [items, total] = await this.eventRepository.findAndCount({
      where,
      order: { startAt: query.type === 'past' ? 'DESC' : 'ASC', id: 'ASC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return this.listResponse('Events retrieved successfully', items.map((item) => this.withPublicTexts(item)), query, total);
  }

  async findPublicEvent(id: string) {
    const event = await this.eventRepository.findOne({
      where: { id, status: EventStatus.PUBLISHED, visibleOnMobile: true },
      relations: { coverages: true },
    });
    if (!event) throw new NotFoundException('Published event was not found');
    const coverages = (event.coverages ?? []).filter(
      (coverage) => coverage.status === EventStatus.PUBLISHED,
    );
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
        ...this.toEventResponse(this.withPublicTexts(event)),
        coverages: coverages.map((coverage) => ({
          ...this.toCoverageResponse(coverage),
          media: media.filter((item) => item.coverageId === coverage.id),
        })),
      },
    };
  }

  async findAdminEvents(query: EventQueryDto) {
    const where: FindOptionsWhere<EventEntity> = {};
    if (query.status) where.status = query.status as EventStatus;
    if (query.category) where.category = query.category;
    if (query.type === 'upcoming') where.endAt = MoreThanOrEqual(new Date());
    if (query.type === 'past') where.endAt = LessThan(new Date());
    const [items, total] = await this.eventRepository.findAndCount({
      where: query.channel
        ? [
            { ...where, [query.channel === 'website' ? 'visibleOnWebsite' : 'visibleOnMobile']: true },
            { ...where, visibleOnWebsite: false, visibleOnMobile: false },
          ]
        : where,
      order: { startAt: query.type === 'past' ? 'DESC' : 'ASC', id: 'ASC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return this.listResponse('Events retrieved successfully', items, query, total);
  }

  async findAdminEvent(id: string) {
    const event = await this.eventRepository.findOne({ where: { id } });
    if (!event) throw new NotFoundException('Event was not found');
    return { success: true, message: 'Event retrieved successfully', data: event };
  }

  async createEvent(dto: CreateEventDto, createdBy: string) {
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
      status: EventStatus.DRAFT,
      visibleOnWebsite: dto.visibleOnWebsite ?? true,
      visibleOnMobile: dto.visibleOnMobile ?? true,
      createdBy,
    });
    this.validateDateRange(event.startAt, event.endAt);
    const saved = await this.eventRepository.save(event);
    return { success: true, message: 'Event created successfully', data: saved };
  }

  async updateEvent(id: string, dto: UpdateEventDto) {
    const event = await this.findEvent(id);
    if (event.status === EventStatus.ARCHIVED) {
      throw new BadRequestException('Archived events cannot be edited');
    }
    if (dto.visibleOnWebsite !== undefined) event.visibleOnWebsite = dto.visibleOnWebsite;
    if (dto.visibleOnMobile !== undefined) event.visibleOnMobile = dto.visibleOnMobile;
    if (dto.title !== undefined) event.title = { ...event.title, ...dto.title };
    if (dto.description !== undefined) event.description = dto.description;
    if (dto.shortDescription !== undefined) event.shortDescription = dto.shortDescription;
    if (dto.coverImage !== undefined) event.coverImage = dto.coverImage;
    if (dto.category !== undefined) event.category = dto.category?.trim() || null;
    if (dto.startAt !== undefined) event.startAt = this.parseDate(dto.startAt);
    if (dto.endAt !== undefined) event.endAt = this.parseDate(dto.endAt);
    if (dto.location !== undefined) event.location = dto.location;
    if (dto.registrationUrl !== undefined) event.registrationUrl = dto.registrationUrl;
    if (dto.additionalInfo !== undefined) event.additionalInfo = dto.additionalInfo;
    this.validateDateRange(event.startAt, event.endAt);
    if (event.status === EventStatus.PUBLISHED) this.validatePublishableEvent(event);
    const saved = await this.eventRepository.save(event);
    return { success: true, message: 'Event updated successfully', data: saved };
  }

  async publishEvent(id: string) {
    const event = await this.findEvent(id);
    if (event.status === EventStatus.ARCHIVED) {
      throw new BadRequestException('Archived events cannot be published');
    }
    this.validatePublishableEvent(event);
    event.status = EventStatus.PUBLISHED;
    const saved = await this.eventRepository.save(event);
    return { success: true, message: 'Event published successfully', data: saved };
  }

  async unpublishEvent(id: string) {
    const event = await this.findEvent(id);
    if (event.status === EventStatus.ARCHIVED) {
      throw new BadRequestException('Archived events cannot be unpublished');
    }
    event.status = EventStatus.DRAFT;
    const saved = await this.eventRepository.save(event);
    return { success: true, message: 'Event unpublished successfully', data: saved };
  }

  async removeEvent(id: string) {
    const event = await this.findEvent(id);
    await this.eventRepository.remove(event);
    // The website can use the same file for its own copy of this event.
    const filename = event.coverImage?.split('/').pop();
    const [website] = filename ? await this.eventRepository.query('SELECT filename FROM academy_website_files WHERE filename = ?', [filename]) : [];
    if (!website) await this.mediaStorage.removeByUrl(event.coverImage);
    return { success: true, message: 'Event deleted successfully' };
  }

  async findPublicCoverages(query: CoverageQueryDto) {
    const where: FindOptionsWhere<EventCoverageEntity> = {
      status: EventStatus.PUBLISHED,
    };
    if (query.eventId) where.eventId = query.eventId;
    const [items, total] = await this.coverageRepository.findAndCount({
      where,
      relations: { event: true, media: true },
      order: { createdAt: 'DESC', id: 'ASC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return this.coverageListResponse(
      'Event coverages retrieved successfully',
      items,
      query,
      total,
    );
  }

  async findPublicCoverage(id: string) {
    const coverage = await this.coverageRepository.findOne({
      where: { id, status: EventStatus.PUBLISHED },
      relations: { event: true, media: true },
    });
    if (!coverage) throw new NotFoundException('Published event coverage was not found');
    if (coverage.event && coverage.event.status !== EventStatus.PUBLISHED) {
      coverage.event = null;
    }
    return {
      success: true,
      message: 'Event coverage retrieved successfully',
      data: this.toCoverageResponse(coverage, true),
    };
  }

  async findAdminCoverages(query: CoverageQueryDto) {
    const where: FindOptionsWhere<EventCoverageEntity> = {};
    if (query.status) where.status = query.status as EventStatus;
    if (query.eventId) where.eventId = query.eventId;
    const [items, total] = await this.coverageRepository.findAndCount({
      where,
      relations: { event: true, media: true },
      order: { createdAt: 'DESC', id: 'ASC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return this.coverageListResponse(
      'Event coverages retrieved successfully',
      items,
      query,
      total,
      true,
    );
  }

  async findAdminCoverage(id: string) {
    const coverage = await this.findCoverage(id, true);
    return {
      success: true,
      message: 'Event coverage retrieved successfully',
      data: this.toCoverageResponse(coverage, true, true),
    };
  }

  async createCoverage(dto: CreateEventCoverageDto, createdBy: string) {
    if (dto.eventId) await this.findEvent(dto.eventId);
    const coverage = this.coverageRepository.create({
      eventId: dto.eventId ?? null,
      title: dto.title,
      description: dto.description ?? null,
      status: EventStatus.DRAFT,
      createdBy,
    });
    const saved = await this.coverageRepository.save(coverage);
    return { success: true, message: 'Event coverage created successfully', data: saved };
  }

  async updateCoverage(id: string, dto: UpdateEventCoverageDto) {
    const coverage = await this.findCoverage(id);
    if (coverage.status === EventStatus.ARCHIVED) {
      throw new BadRequestException('Archived event coverages cannot be edited');
    }
    if (dto.eventId !== undefined) {
      if (dto.eventId) await this.findEvent(dto.eventId);
      coverage.eventId = dto.eventId;
    }
    if (dto.title !== undefined) coverage.title = { ...coverage.title, ...dto.title };
    if (dto.description !== undefined) coverage.description = dto.description;
    if (coverage.status === EventStatus.PUBLISHED) {
      this.validatePublishableCoverage(coverage, await this.mediaRepository.find({
        where: { coverageId: id },
      }));
    }
    const saved = await this.coverageRepository.save(coverage);
    return { success: true, message: 'Event coverage updated successfully', data: saved };
  }

  async publishCoverage(id: string) {
    const coverage = await this.findCoverage(id);
    if (coverage.status === EventStatus.ARCHIVED) {
      throw new BadRequestException('Archived event coverages cannot be published');
    }
    const media = await this.mediaRepository.find({ where: { coverageId: id } });
    this.validatePublishableCoverage(coverage, media);
    coverage.status = EventStatus.PUBLISHED;
    const saved = await this.coverageRepository.save(coverage);
    return { success: true, message: 'Event coverage published successfully', data: saved };
  }

  async unpublishCoverage(id: string) {
    const coverage = await this.findCoverage(id);
    if (coverage.status === EventStatus.ARCHIVED) {
      throw new BadRequestException('Archived event coverages cannot be unpublished');
    }
    coverage.status = EventStatus.DRAFT;
    const saved = await this.coverageRepository.save(coverage);
    return { success: true, message: 'Event coverage unpublished successfully', data: saved };
  }

  async removeCoverage(id: string) {
    const coverage = await this.findCoverage(id);
    const media = await this.mediaRepository.find({ where: { coverageId: id } });
    await this.coverageRepository.remove(coverage);
    await Promise.all(media.map((item) => this.mediaStorage.removeByUrl(item.mediaUrl)));
    return { success: true, message: 'Event coverage deleted successfully' };
  }

  async addCoverageMedia(
    id: string,
    file: UploadedEventFile | undefined,
    dto: AddCoverageMediaDto,
  ) {
    const coverage = await this.findCoverage(id);
    if (coverage.status === EventStatus.ARCHIVED) {
      throw new BadRequestException('Archived event coverages cannot be edited');
    }
    let mediaType: EventCoverageMediaType;
    let mediaUrl: string;
    if (file) {
      mediaType = EventsMediaStorageService.coverageTypeForMime(file.mimetype);
      const stored = await this.mediaStorage.save(file, mediaType);
      mediaUrl = stored.mediaUrl;
    } else {
      if (!dto.mediaUrl) {
        throw new BadRequestException('A media file or uploaded mediaUrl is required');
      }
      const stored = await this.mediaStorage.validateUploadedMediaUrl(dto.mediaUrl);
      if (dto.mediaType && dto.mediaType !== stored.mediaType) {
        throw new BadRequestException('The declared media type does not match the uploaded file');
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
    } catch (error) {
      if (file) await this.mediaStorage.removeByUrl(mediaUrl);
      throw error;
    }
  }

  async updateCoverageMedia(
    coverageId: string,
    mediaId: string,
    dto: UpdateCoverageMediaDto,
  ) {
    const coverage = await this.findCoverage(coverageId);
    if (coverage.status === EventStatus.ARCHIVED) {
      throw new BadRequestException('Archived event coverages cannot be edited');
    }
    const media = await this.mediaRepository.findOne({
      where: { id: mediaId, coverageId },
    });
    if (!media) throw new NotFoundException('Coverage media was not found');
    if (dto.sortOrder !== undefined) media.sortOrder = dto.sortOrder;
    if (dto.thumbnailUrl !== undefined) media.thumbnailUrl = dto.thumbnailUrl;
    const saved = await this.mediaRepository.save(media);
    return { success: true, message: 'Coverage media updated successfully', data: saved };
  }

  async removeCoverageMedia(coverageId: string, mediaId: string) {
    const coverage = await this.findCoverage(coverageId);
    if (coverage.status === EventStatus.ARCHIVED) {
      throw new BadRequestException('Archived event coverages cannot be edited');
    }
    const media = await this.mediaRepository.findOne({
      where: { id: mediaId, coverageId },
    });
    if (!media) throw new NotFoundException('Coverage media was not found');
    await this.mediaRepository.remove(media);
    await this.mediaStorage.removeByUrl(media.mediaUrl);
    return { success: true, message: 'Coverage media deleted successfully' };
  }

  async findPublishedMedia(filename: string) {
    const path = this.mediaStorage.getStoredFilePath(filename);
    const publicUrlSuffix = `/api/v1/events-media/${filename}`;
    const event = await this.eventRepository.findOne({
      where: { coverImage: Like(`%${publicUrlSuffix}`), status: EventStatus.PUBLISHED },
    });
    if (event) return { path };
    const media = await this.mediaRepository.findOne({
      where: {
        mediaUrl: Like(`%${publicUrlSuffix}`),
        coverage: { status: EventStatus.PUBLISHED },
      },
      relations: { coverage: true },
    });
    if (media) return { path };
    const inHomeVideo = await this.homeVideoRepository.findOne({
      where: [{ videoUrl: Like(`%${publicUrlSuffix}`) }, { thumbnailUrl: Like(`%${publicUrlSuffix}`) }],
    });
    if (inHomeVideo) return { path };
    throw new NotFoundException('Published event media was not found');
  }

  private async findEvent(id: string) {
    const event = await this.eventRepository.findOne({ where: { id } });
    if (!event) throw new NotFoundException('Event was not found');
    return event;
  }

  private async findCoverage(id: string, withRelations = false) {
    const coverage = await this.coverageRepository.findOne({
      where: { id },
      ...(withRelations ? { relations: { event: true, media: true } } : {}),
    });
    if (!coverage) throw new NotFoundException('Event coverage was not found');
    return coverage;
  }

  private parseDate(value?: string | null) {
    if (value === undefined || value === null || value === '') return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Event dates must be valid ISO date-time values');
    }
    return date;
  }

  private validateDateRange(startAt: Date | null, endAt: Date | null) {
    if (startAt && endAt && endAt.getTime() < startAt.getTime()) {
      throw new BadRequestException('Event end date cannot be before its start date');
    }
  }

  private validatePublishableEvent(event: EventEntity) {
    this.requireLocalized(event.title, 'Event title');
    this.requireLocalized(event.shortDescription, 'Event short description');
    this.requireLocalized(event.description, 'Event description');
    if (!event.coverImage) throw new BadRequestException('A cover image is required before publishing');
    try {
      const coverUrl = new URL(event.coverImage);
      if (
        coverUrl.pathname.startsWith('/api/v1/events-media/') &&
        !/\.(jpg|png|webp)$/i.test(coverUrl.pathname)
      ) {
        throw new BadRequestException('An uploaded event cover must be an image');
      }
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
    }
    if (!event.startAt || !event.endAt) {
      throw new BadRequestException('Event start and end dates are required before publishing');
    }
    this.validateDateRange(event.startAt, event.endAt);
  }

  private validatePublishableCoverage(
    coverage: EventCoverageEntity,
    media: EventCoverageMediaEntity[],
  ) {
    this.requireLocalized(coverage.title, 'Coverage title');
    if (!media.length) {
      throw new BadRequestException('At least one media item is required before publishing coverage');
    }
  }

  private requireLocalized(value: Record<string, string> | null, label: string) {
    if (!value || LANGUAGES.some((language) => !value[language]?.trim())) {
      throw new BadRequestException(`${label} must be provided in English, Arabic, and German`);
    }
  }

  private listResponse(
    message: string,
    items: EventEntity[],
    query: EventQueryDto,
    total: number,
  ) {
    return {
      success: true,
      message,
      data: {
        items: items.map((item) => this.toEventResponse(item)),
        pagination: this.pagination(query, total),
      },
    };
  }

  private coverageListResponse(
    message: string,
    items: EventCoverageEntity[],
    query: CoverageQueryDto,
    total: number,
    includeUnpublishedEvent = false,
  ) {
    return {
      success: true,
      message,
      data: {
        items: items.map((item) =>
          this.toCoverageResponse(item, true, includeUnpublishedEvent),
        ),
        pagination: this.pagination(query, total),
      },
    };
  }

  private pagination(query: { page: number; limit: number }, total: number) {
    return {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  /** The mobile app rejects the whole list when one event has no description or short description, as imported events do. */
  private withPublicTexts(event: EventEntity): EventEntity {
    const filled = (content: EventLocalizedContent | null) =>
      LANGUAGES.some((language) => content?.[language]?.trim()) ? content : null;
    const description = filled(event.description) ?? filled(event.shortDescription) ?? event.title;
    const excerpt = Object.fromEntries(LANGUAGES.map((language) => {
      const text = (description[language] ?? '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
      return [language, text.length > 160 ? `${text.slice(0, 160).replace(/\s\S*$/, '')}…` : text];
    }));
    return { ...event, description, shortDescription: filled(event.shortDescription) ?? excerpt };
  }

  private toEventResponse(event: EventEntity) {
    const { coverages, ...fields } = event;
    return fields;
  }

  private toCoverageResponse(
    coverage: EventCoverageEntity,
    includeMedia = false,
    includeUnpublishedEvent = false,
  ) {
    const { event, media, ...fields } = coverage;
    return {
      ...fields,
      event: event &&
        (includeUnpublishedEvent || event.status === EventStatus.PUBLISHED)
        ? { id: event.id, title: event.title, startAt: event.startAt, endAt: event.endAt }
        : null,
      ...(includeMedia
        ? { media: [...(media ?? [])].sort((a, b) => a.sortOrder - b.sortOrder) }
        : {}),
    };
  }

}
