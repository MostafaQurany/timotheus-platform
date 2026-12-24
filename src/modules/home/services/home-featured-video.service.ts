import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventCoverageMediaType } from '../../events/entities/event-coverage-media.entity';
import { EventsMediaStorageService, UploadedEventFile } from '../../events/services/events-media-storage.service';
import { SaveFeaturedVideoDto } from '../dto/save-featured-video.dto';
import {
  HOME_FEATURED_VIDEO_ID,
  HomeFeaturedVideoEntity,
  LocalizedText,
} from '../entities/home-featured-video.entity';

@Injectable()
export class HomeFeaturedVideoService {
  constructor(
    @InjectRepository(HomeFeaturedVideoEntity)
    private readonly videos: Repository<HomeFeaturedVideoEntity>,
    private readonly mediaStorage: EventsMediaStorageService,
  ) {}

  find() {
    return this.videos.findOneByOrFail({ id: HOME_FEATURED_VIDEO_ID });
  }

  async save(dto: SaveFeaturedVideoDto) {
    if (dto.isEnabled && !dto.videoUrl) {
      throw new BadRequestException('Upload a video before showing the card');
    }
    const previous = await this.find();
    const videoUrl = await this.uploadedUrl(dto.videoUrl, EventCoverageMediaType.VIDEO);
    const thumbnailUrl = await this.uploadedUrl(dto.thumbnailUrl, EventCoverageMediaType.IMAGE);
    await this.videos.save({
      ...previous,
      title: dto.title,
      subtitle: dto.subtitle,
      sourceText: dto.sourceText,
      videoUrl,
      thumbnailUrl,
      academyLinkUrl: dto.academyLinkUrl || null,
      isEnabled: dto.isEnabled,
      updatedAt: new Date(),
    });
    if (previous.videoUrl !== videoUrl) await this.mediaStorage.removeByUrl(previous.videoUrl);
    if (previous.thumbnailUrl !== thumbnailUrl) await this.mediaStorage.removeByUrl(previous.thumbnailUrl);
    return this.find();
  }

  async upload(file: UploadedEventFile | undefined, type: EventCoverageMediaType) {
    if (!file) throw new BadRequestException('A file is required');
    return (await this.mediaStorage.save(file, type)).mediaUrl;
  }

  /** The card in the shape the app's home screen reads; the app hides or replaces what is null. */
  async forApp(lang: string) {
    const video = await this.find();
    const text = (value: LocalizedText) => value[lang as keyof LocalizedText] || value.en || '';
    return {
      title: text(video.title),
      subtitle: text(video.subtitle),
      sourceText: text(video.sourceText),
      videoUrl: video.videoUrl,
      thumbnailUrl: video.thumbnailUrl,
      academyLinkUrl: video.academyLinkUrl,
      isEnabled: video.isEnabled,
      updatedAt: video.updatedAt,
    };
  }

  /** The card inside the full home response; null hides it. */
  async forHome(lang: string) {
    const { isEnabled, updatedAt: _updatedAt, ...card } = await this.forApp(lang);
    if (!isEnabled) return null;
    return {
      ...card,
      // Until a video is uploaded, the app keeps getting the original link and bundled picture.
      videoUrl: card.videoUrl ?? 'https://www.facebook.com/timotheusmission',
      thumbnailUrl: card.thumbnailUrl ?? (card.videoUrl ? null : 'assets/images/academy_video_thumb.jpg'),
    };
  }

  private async uploadedUrl(url: string | null | undefined, type: EventCoverageMediaType) {
    if (!url) return null;
    const media = await this.mediaStorage.validateUploadedMediaUrl(url);
    if (media.mediaType !== type) throw new BadRequestException(`Expected an uploaded ${type} file`);
    return media.mediaUrl;
  }
}
