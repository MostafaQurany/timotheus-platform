import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Res,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { EventsService } from '../services/events.service';

const MEDIA_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  webm: 'video/webm',
};

@ApiTags('Event Media')
@Controller('api/v1/events-media')
export class EventMediaController {
  constructor(private readonly eventsService: EventsService) {}

  @Get(':filename')
  @ApiOperation({ summary: 'Serve media attached to a published event or coverage' })
  @ApiParam({ name: 'filename', type: String })
  async serve(
    @Param('filename') filename: string,
    @Res() response: Response,
  ) {
    const type = MEDIA_TYPES[filename.split('.').pop()?.toLowerCase() ?? ''];
    if (!type) throw new NotFoundException('Event media was not found');
    const { path } = await this.eventsService.findPublishedMedia(filename);
    response.setHeader('Content-Type', type);
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    response.sendFile(path, (error) => {
      if (error && !response.headersSent) response.status(404).end();
    });
  }
}
