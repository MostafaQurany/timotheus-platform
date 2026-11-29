import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LighthouseLinksQueryDto } from '../dto/lighthouse-links-query.dto';
import { CreateLighthouseLinkDto } from '../dto/create-lighthouse-link.dto';
import { UpdateLighthouseLinkDto } from '../dto/update-lighthouse-link.dto';
import {
  LighthouseLinkEntity,
  LighthouseLinkStatus,
} from '../entities/lighthouse-link.entity';

const EMPTY_LOCALIZED_CONTENT = { en: '', ar: '', de: '' };
const REQUIRED_LANGUAGES = ['en', 'ar', 'de'] as const;

@Injectable()
export class LighthouseService {
  constructor(
    @InjectRepository(LighthouseLinkEntity)
    private readonly linkRepository: Repository<LighthouseLinkEntity>,
  ) {}

  async findPublished(query: LighthouseLinksQueryDto) {
    const [items, total] = await this.linkRepository.findAndCount({
      where: { status: LighthouseLinkStatus.PUBLISHED },
      order: { sortOrder: 'ASC', id: 'ASC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });

    return {
      success: true,
      message: 'LightHouse links retrieved successfully',
      data: {
        items: items.map((item) => this.toPublicLink(item)),
        meta: this.getPaginationMeta(query, total),
      },
    };
  }

  async findPublishedById(id: string) {
    const link = await this.linkRepository.findOne({
      where: { id, status: LighthouseLinkStatus.PUBLISHED },
    });
    if (!link) {
      throw new NotFoundException('Published LightHouse link was not found');
    }

    return {
      success: true,
      message: 'LightHouse link retrieved successfully',
      data: this.toPublicLink(link),
    };
  }

  async findPublishedForHome() {
    const links = await this.linkRepository.find({
      where: { status: LighthouseLinkStatus.PUBLISHED },
      order: { sortOrder: 'ASC', id: 'ASC' },
    });
    return links.map((link) => this.toPublicLink(link));
  }

  async findAllAdmin(query: LighthouseLinksQueryDto) {
    const [items, total] = await this.linkRepository.findAndCount({
      order: { sortOrder: 'ASC', id: 'ASC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });

    return {
      data: items,
      meta: this.getPaginationMeta(query, total),
    };
  }

  async findOneAdmin(id: string) {
    const link = await this.linkRepository.findOne({ where: { id } });
    if (!link) {
      throw new NotFoundException('LightHouse link was not found');
    }

    return link;
  }

  async create(dto: CreateLighthouseLinkDto, createdBy: string) {
    const link = this.linkRepository.create({
      title: { ...EMPTY_LOCALIZED_CONTENT, ...dto.title },
      description: dto.description ?? null,
      icon: dto.icon ?? null,
      imageUrl: dto.imageUrl ?? null,
      destinationUrl: dto.destinationUrl ?? null,
      sortOrder: dto.sortOrder ?? 0,
      status: LighthouseLinkStatus.DRAFT,
      createdBy,
    });

    return this.linkRepository.save(link);
  }

  async update(id: string, dto: UpdateLighthouseLinkDto) {
    const link = await this.findOneAdmin(id);
    if (link.status === LighthouseLinkStatus.ARCHIVED) {
      throw new BadRequestException('Archived LightHouse links cannot be edited');
    }

    if (dto.title) {
      link.title = { ...link.title, ...dto.title };
    }
    if (dto.description !== undefined) {
      link.description = dto.description;
    }
    if (dto.icon !== undefined) {
      link.icon = dto.icon;
    }
    if (dto.imageUrl !== undefined) {
      link.imageUrl = dto.imageUrl;
    }
    if (dto.destinationUrl !== undefined) {
      link.destinationUrl = dto.destinationUrl;
    }
    if (dto.sortOrder !== undefined) {
      link.sortOrder = dto.sortOrder;
    }

    if (link.status === LighthouseLinkStatus.PUBLISHED) {
      this.validatePublishable(link);
    }

    return this.linkRepository.save(link);
  }

  async publish(id: string) {
    const link = await this.findOneAdmin(id);
    if (link.status === LighthouseLinkStatus.ARCHIVED) {
      throw new BadRequestException('Archived LightHouse links cannot be published');
    }

    this.validatePublishable(link);
    link.status = LighthouseLinkStatus.PUBLISHED;
    return this.linkRepository.save(link);
  }

  async unpublish(id: string) {
    const link = await this.findOneAdmin(id);
    if (link.status === LighthouseLinkStatus.ARCHIVED) {
      throw new BadRequestException('Archived LightHouse links cannot be unpublished');
    }

    link.status = LighthouseLinkStatus.DRAFT;
    return this.linkRepository.save(link);
  }

  async remove(id: string) {
    const link = await this.findOneAdmin(id);
    await this.linkRepository.remove(link);
    return { success: true };
  }

  private validatePublishable(link: LighthouseLinkEntity) {
    for (const language of REQUIRED_LANGUAGES) {
      if (!link.title?.[language]?.trim()) {
        throw new BadRequestException(
          `A title in ${language} is required before publishing`,
        );
      }
    }

    if (
      link.description &&
      REQUIRED_LANGUAGES.some((language) => !link.description?.[language]?.trim())
    ) {
      throw new BadRequestException(
        'Descriptions must be provided in English, Arabic, and German',
      );
    }

    if (!this.isValidDestination(link.destinationUrl)) {
      throw new BadRequestException(
        'A valid HTTP or HTTPS destination URL is required before publishing',
      );
    }
  }

  private isValidDestination(destination: string | null) {
    if (!destination) {
      return false;
    }

    try {
      const url = new URL(destination);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }

  private getPaginationMeta(query: LighthouseLinksQueryDto, total: number) {
    return {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  private toPublicLink(link: LighthouseLinkEntity) {
    return {
      id: link.id,
      title: link.title,
      description: link.description,
      icon: link.icon,
      imageUrl: link.imageUrl,
      destinationUrl: link.destinationUrl,
      sortOrder: link.sortOrder,
      status: link.status,
    };
  }
}
