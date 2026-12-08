import { Controller, Get, Headers, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { OpenHeavensService } from '../services/open-heavens.service';

@ApiTags('Open Heavens')
@Controller('api/v1/open-heavens')
export class OpenHeavensController {
  constructor(private readonly service: OpenHeavensService) {}
  @Get() @ApiOperation({ summary: 'Get Open Heavens overview' })
  overview(@Headers('accept-language') header?: string, @Query('lang') lang?: string) { return this.service.publicOverview(header, lang); }
  @Get('schedules') schedules(@Headers('accept-language') header?: string, @Query('lang') lang?: string) { return this.service.publicSchedules(header, lang); }
  @Get('schedules/:id') schedule(@Param('id', ParseUUIDPipe) id: string, @Headers('accept-language') header?: string, @Query('lang') lang?: string) { return this.service.publicSchedule(id, header, lang); }
  @Get('groups') groups(@Headers('accept-language') header?: string, @Query('lang') lang?: string) { return this.service.publicGroups(header, lang); }
  @Get('groups/:id') group(@Param('id', ParseUUIDPipe) id: string, @Headers('accept-language') header?: string, @Query('lang') lang?: string) { return this.service.publicGroup(id, header, lang); }
  @Get('meetings') meetings(@Headers('accept-language') header?: string, @Query('lang') lang?: string) { return this.service.publicMeetings(header, lang); }
  @Get('meetings/:id') meeting(@Param('id', ParseUUIDPipe) id: string, @Headers('accept-language') header?: string, @Query('lang') lang?: string) { return this.service.publicMeeting(id, header, lang); }
}
