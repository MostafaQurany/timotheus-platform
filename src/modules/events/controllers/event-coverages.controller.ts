import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CoverageQueryDto } from '../dto/coverage-query.dto';
import { EventsService } from '../services/events.service';

@ApiTags('Event Coverages')
@Controller('api/v1/event-coverages')
export class EventCoveragesController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  @ApiOperation({ summary: 'List published event coverages' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'eventId', required: false, type: String })
  findPublished(@Query() query: CoverageQueryDto) {
    return this.eventsService.findPublicCoverages(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a published event coverage' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.eventsService.findPublicCoverage(id);
  }
}
