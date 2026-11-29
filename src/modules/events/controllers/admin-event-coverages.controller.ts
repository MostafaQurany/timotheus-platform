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
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { AdminRolesGuard } from '../../../common/guards/admin-roles.guard';
import { AdminRequest } from '../../admin/types/admin-request.type';
import { AddCoverageMediaDto } from '../dto/add-coverage-media.dto';
import { CoverageQueryDto } from '../dto/coverage-query.dto';
import { CreateEventCoverageDto } from '../dto/create-event-coverage.dto';
import { UpdateCoverageMediaDto } from '../dto/update-coverage-media.dto';
import { UpdateEventCoverageDto } from '../dto/update-event-coverage.dto';
import { EventsMediaStorageService } from '../services/events-media-storage.service';
import { EventsService } from '../services/events.service';

@ApiTags('Admin Event Coverages')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), AdminRolesGuard)
@Controller('api/v1/admin/event-coverages')
export class AdminEventCoveragesController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly mediaStorage: EventsMediaStorageService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List event coverages for administration' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, enum: ['draft', 'published', 'archived'] })
  @ApiQuery({ name: 'eventId', required: false, type: String })
  findAll(@Query() query: CoverageQueryDto) {
    return this.eventsService.findAdminCoverages(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve event coverage for administration' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.eventsService.findAdminCoverage(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create an event coverage draft' })
  create(@Body() dto: CreateEventCoverageDto, @Req() request: AdminRequest) {
    return this.eventsService.createCoverage(dto, request.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update event coverage' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEventCoverageDto,
  ) {
    return this.eventsService.updateCoverage(id, dto);
  }

  @Post(':id/media')
  @ApiOperation({ summary: 'Upload an event coverage image or video' })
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
  addMedia(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: { mimetype: string; buffer: Buffer } | undefined,
    @Body() dto: AddCoverageMediaDto,
  ) {
    if (!file) throw new BadRequestException('A media file is required');
    return this.eventsService.addCoverageMedia(id, file, dto);
  }

  @Patch(':id/media/:mediaId')
  @ApiOperation({ summary: 'Update coverage media order or thumbnail' })
  updateMedia(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('mediaId', ParseUUIDPipe) mediaId: string,
    @Body() dto: UpdateCoverageMediaDto,
  ) {
    return this.eventsService.updateCoverageMedia(id, mediaId, dto);
  }

  @Delete(':id/media/:mediaId')
  @ApiOperation({ summary: 'Delete coverage media' })
  removeMedia(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('mediaId', ParseUUIDPipe) mediaId: string,
  ) {
    return this.eventsService.removeCoverageMedia(id, mediaId);
  }

  @Patch(':id/publish')
  @ApiOperation({ summary: 'Publish event coverage' })
  publish(@Param('id', ParseUUIDPipe) id: string) {
    return this.eventsService.publishCoverage(id);
  }

  @Patch(':id/unpublish')
  @ApiOperation({ summary: 'Unpublish event coverage' })
  unpublish(@Param('id', ParseUUIDPipe) id: string) {
    return this.eventsService.unpublishCoverage(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete event coverage' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.eventsService.removeCoverage(id);
  }
}
