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
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { AdminRolesGuard } from '../../../common/guards/admin-roles.guard';
import { AdminRequest } from '../../admin/types/admin-request.type';
import { CreateLighthouseLinkDto } from '../dto/create-lighthouse-link.dto';
import { LighthouseLinksQueryDto } from '../dto/lighthouse-links-query.dto';
import { UpdateLighthouseLinkDto } from '../dto/update-lighthouse-link.dto';
import { LighthouseImageStorageService } from '../services/lighthouse-image-storage.service';
import { LighthouseService } from '../services/lighthouse.service';

@ApiTags('Admin LightHouse')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), AdminRolesGuard)
@Controller('api/v1/admin/lighthouse/links')
export class AdminLighthouseController {
  constructor(
    private readonly lighthouseService: LighthouseService,
    private readonly imageStorageService: LighthouseImageStorageService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List LightHouse links for administration' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAll(@Query() query: LighthouseLinksQueryDto) {
    return this.lighthouseService.findAllAdmin(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a LightHouse link for administration' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.lighthouseService.findOneAdmin(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a LightHouse link draft' })
  create(@Body() dto: CreateLighthouseLinkDto, @Req() request: AdminRequest) {
    return this.lighthouseService.create(dto, request.user.id);
  }

  @Post('images')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_request, file, callback) => {
        if (!LighthouseImageStorageService.supportsImageType(file.mimetype)) {
          callback(
            new BadRequestException('Only JPEG, PNG, and WebP images are allowed'),
            false,
          );
          return;
        }
        callback(null, true);
      },
    }),
  )
  uploadImage(
    @UploadedFile()
    file: { mimetype: string; buffer: Buffer } | undefined,
  ) {
    if (!file) {
      throw new BadRequestException('An image file is required');
    }
    return this.imageStorageService.save(file);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a LightHouse link' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateLighthouseLinkDto,
  ) {
    return this.lighthouseService.update(id, dto);
  }

  @Patch(':id/publish')
  @ApiOperation({ summary: 'Publish a LightHouse link' })
  publish(@Param('id', ParseUUIDPipe) id: string) {
    return this.lighthouseService.publish(id);
  }

  @Patch(':id/unpublish')
  @ApiOperation({ summary: 'Unpublish a LightHouse link' })
  unpublish(@Param('id', ParseUUIDPipe) id: string) {
    return this.lighthouseService.unpublish(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a LightHouse link' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.lighthouseService.remove(id);
  }
}
