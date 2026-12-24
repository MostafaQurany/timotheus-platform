import {
  BadRequestException, Body, Controller, Get, Post, Put, UploadedFile, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminRolesGuard } from '../../../common/guards/admin-roles.guard';
import { EventCoverageMediaType } from '../../events/entities/event-coverage-media.entity';
import { UploadedEventFile } from '../../events/services/events-media-storage.service';
import { SaveFeaturedVideoDto } from '../dto/save-featured-video.dto';
import { HomeFeaturedVideoService } from '../services/home-featured-video.service';

const only = (megabytes: number, types: string[], message: string) =>
  FileInterceptor('file', {
    limits: { fileSize: megabytes * 1024 * 1024 },
    fileFilter: (_request, file, callback) =>
      types.includes(file.mimetype) ? callback(null, true) : callback(new BadRequestException(message), false),
  });

@ApiTags('Admin Home')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), AdminRolesGuard)
@Controller('api/v1/admin/home/featured-video')
export class AdminHomeController {
  constructor(private readonly featuredVideo: HomeFeaturedVideoService) {}

  @Get()
  @ApiOperation({ summary: 'Get the promo video of the app home screen' })
  async find() {
    return { success: true, data: await this.featuredVideo.find() };
  }

  @Put()
  @ApiOperation({ summary: 'Save the promo video of the app home screen' })
  async save(@Body() dto: SaveFeaturedVideoDto) {
    return { success: true, data: await this.featuredVideo.save(dto) };
  }

  @Post('upload')
  @ApiOperation({ summary: 'Upload the promo video (MP4, up to 30 MB)' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(only(30, ['video/mp4'], 'Only MP4 videos are allowed'))
  async uploadVideo(@UploadedFile() file: UploadedEventFile | undefined) {
    return { success: true, data: { videoUrl: await this.featuredVideo.upload(file, EventCoverageMediaType.VIDEO) } };
  }

  @Post('upload-thumbnail')
  @ApiOperation({ summary: 'Upload the promo cover image (JPEG, PNG or WebP, up to 5 MB)' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(only(5, ['image/jpeg', 'image/png', 'image/webp'], 'Only JPEG, PNG and WebP images are allowed'))
  async uploadThumbnail(@UploadedFile() file: UploadedEventFile | undefined) {
    return { success: true, data: { thumbnailUrl: await this.featuredVideo.upload(file, EventCoverageMediaType.IMAGE) } };
  }
}
