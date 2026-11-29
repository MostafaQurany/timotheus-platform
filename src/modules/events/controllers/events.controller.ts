import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { EventQueryDto } from '../dto/event-query.dto';
import { EventsService } from '../services/events.service';

@ApiTags('Events')
@Controller('api/v1/events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  @ApiOperation({ summary: 'List published events' })
  @ApiQuery({ name: 'type', required: false, enum: ['all', 'upcoming', 'past'] })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'lang', required: false, enum: ['en', 'ar', 'de'] })
  @ApiQuery({ name: 'category', required: false, type: String })
  findPublished(@Query() query: EventQueryDto) {
    return this.eventsService.findPublicEvents(query);
  }

  @Get('upcoming')
  @ApiOperation({ summary: 'List upcoming published events' })
  findUpcoming(@Query() query: EventQueryDto) {
    return this.eventsService.findPublicEvents({ ...query, type: 'upcoming' });
  }

  @Get('past')
  @ApiOperation({ summary: 'List past published events' })
  findPast(@Query() query: EventQueryDto) {
    return this.eventsService.findPublicEvents({ ...query, type: 'past' });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a published event' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.eventsService.findPublicEvent(id);
  }
}
