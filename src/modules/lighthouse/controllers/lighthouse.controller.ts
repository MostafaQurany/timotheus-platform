import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { LighthouseLinksQueryDto } from '../dto/lighthouse-links-query.dto';
import { LighthouseService } from '../services/lighthouse.service';

@ApiTags('LightHouse')
@Controller('api/v1/lighthouse/links')
export class LighthouseController {
  constructor(private readonly lighthouseService: LighthouseService) {}

  @Get()
  @ApiOperation({ summary: 'List published LightHouse links' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findPublished(@Query() query: LighthouseLinksQueryDto) {
    return this.lighthouseService.findPublished(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a published LightHouse link' })
  findPublishedById(@Param('id', ParseUUIDPipe) id: string) {
    return this.lighthouseService.findPublishedById(id);
  }
}
