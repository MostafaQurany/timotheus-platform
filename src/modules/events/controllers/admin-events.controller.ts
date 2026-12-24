import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import type { Response } from 'express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { AdminRolesGuard } from '../../../common/guards/admin-roles.guard';
import { AdminRequest } from '../../admin/types/admin-request.type';
import { CreateEventDto } from '../dto/create-event.dto';
import { EventQueryDto } from '../dto/event-query.dto';
import { UpdateEventDto } from '../dto/update-event.dto';
import { EventsMediaStorageService } from '../services/events-media-storage.service';
import { EventsService } from '../services/events.service';

@ApiTags('Admin Events')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), AdminRolesGuard)
@Controller('api/v1/admin/events')
export class AdminEventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly mediaStorage: EventsMediaStorageService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List events for administration' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, enum: ['draft', 'published', 'archived'] })
  @ApiQuery({ name: 'channel', required: false, enum: ['website', 'mobile'] })
  findAll(@Query() query: EventQueryDto) {
    return this.eventsService.findAdminEvents(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve an event for administration' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.eventsService.findAdminEvent(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create an event draft' })
  create(@Body() dto: CreateEventDto, @Req() request: AdminRequest) {
    return this.eventsService.createEvent(dto, request.user.id);
  }

  @Get('media/:filename')
  @ApiOperation({ summary: 'Preview an uploaded event file, published or not' })
  previewMedia(@Param('filename') filename: string, @Res() response: Response) {
    const path = this.mediaStorage.getStoredFilePath(filename);
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Cache-Control', 'private, no-store');
    response.sendFile(path, (error) => {
      if (error && !response.headersSent) response.status(404).end();
    });
  }

  @Post('media/upload')
  @ApiOperation({ summary: 'Upload an event cover or coverage media file' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 100 * 1024 * 1024 },
      fileFilter: (_request, file, callback) => {
        if (!EventsMediaStorageService.supportsCoverageType(file.mimetype)) {
          callback(
            new BadRequestException('Only JPEG, PNG, WebP, MP4, MOV, and WebM files are allowed'),
            false,
          );
          return;
        }
        callback(null, true);
      },
    }),
  )
  async uploadMedia(
    @UploadedFile() file: { mimetype: string; buffer: Buffer } | undefined,
  ) {
    if (!file) throw new BadRequestException('A media file is required');
    const mediaType = EventsMediaStorageService.coverageTypeForMime(file.mimetype);
    const saved = await this.mediaStorage.save(file, mediaType);
    return { mediaUrl: saved.mediaUrl, thumbnailUrl: null };
  }

  @Post('cover')
  @ApiOperation({ summary: 'Upload an event cover image' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 8 * 1024 * 1024 },
      fileFilter: (_request, file, callback) => {
        if (!EventsMediaStorageService.supportsCoverType(file.mimetype)) {
          callback(new BadRequestException('Only JPEG, PNG, and WebP cover images are allowed'), false);
          return;
        }
        callback(null, true);
      },
    }),
  )
  async uploadCover(
    @UploadedFile() file: { mimetype: string; buffer: Buffer } | undefined,
  ) {
    if (!file) throw new BadRequestException('A cover image file is required');
    const saved = await this.mediaStorage.save(file, 'cover');
    return {
      success: true,
      message: 'Event cover uploaded successfully',
      data: { coverImage: saved.mediaUrl },
    };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an event' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateEventDto) {
    return this.eventsService.updateEvent(id, dto);
  }

  @Patch(':id/publish')
  @ApiOperation({ summary: 'Publish an event' })
  publish(@Param('id', ParseUUIDPipe) id: string) {
    return this.eventsService.publishEvent(id);
  }

  @Patch(':id/unpublish')
  @ApiOperation({ summary: 'Unpublish an event' })
  unpublish(@Param('id', ParseUUIDPipe) id: string) {
    return this.eventsService.unpublishEvent(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an event' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.eventsService.removeEvent(id);
  }
}
