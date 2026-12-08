import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AdminRolesGuard } from '../../../common/guards/admin-roles.guard';
import { AdminRequest } from '../../admin/types/admin-request.type';
import { CreatePrayerGroupDto, CreatePrayerMeetingDto, CreatePrayerScheduleDto, UpdatePrayerGroupDto, UpdatePrayerMeetingDto, UpdatePrayerScheduleDto } from '../dto/open-heavens.dto';
import { PrayerContentStatusDto, PrayerMeetingStatusDto } from '../dto/status.dto';
import { OpenHeavensService } from '../services/open-heavens.service';

@ApiTags('Admin Open Heavens')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), AdminRolesGuard)
@Controller('api/v1/open-heavens/admin')
export class AdminOpenHeavensController {
  constructor(private readonly service: OpenHeavensService) {}
  @Get('overview') overview() { return this.service.overview(); }
  @Get('schedules') async schedules() { return { success: true, data: await this.service.listSchedules() }; }
  @Post('schedules') createSchedule(@Body() dto: CreatePrayerScheduleDto, @Req() req: AdminRequest) { return this.service.createSchedule(dto, req.user.id); }
  @Get('schedules/:id') schedule(@Param('id', ParseUUIDPipe) id: string) { return this.service.schedule(id); }
  @Patch('schedules/:id') updateSchedule(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePrayerScheduleDto, @Req() req: AdminRequest) { return this.service.updateSchedule(id, dto, req.user.id); }
  @Patch('schedules/:id/status') statusSchedule(@Param('id', ParseUUIDPipe) id: string, @Body() dto: PrayerContentStatusDto, @Req() req: AdminRequest) { return this.service.statusSchedule(id, dto.status, req.user.id); }
  @Delete('schedules/:id') deleteSchedule(@Param('id', ParseUUIDPipe) id: string) { return this.service.deleteSchedule(id); }
  @Get('groups') async groups() { return { success: true, data: await this.service.listGroups() }; }
  @Post('groups') createGroup(@Body() dto: CreatePrayerGroupDto, @Req() req: AdminRequest) { return this.service.createGroup(dto, req.user.id); }
  @Get('groups/:id') group(@Param('id', ParseUUIDPipe) id: string) { return this.service.group(id); }
  @Patch('groups/:id') updateGroup(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePrayerGroupDto, @Req() req: AdminRequest) { return this.service.updateGroup(id, dto, req.user.id); }
  @Patch('groups/:id/status') statusGroup(@Param('id', ParseUUIDPipe) id: string, @Body() dto: PrayerContentStatusDto, @Req() req: AdminRequest) { return this.service.statusGroup(id, dto.status, req.user.id); }
  @Delete('groups/:id') deleteGroup(@Param('id', ParseUUIDPipe) id: string) { return this.service.deleteGroup(id); }
  @Get('meetings') async meetings() { return { success: true, data: await this.service.listMeetings() }; }
  @Post('meetings') createMeeting(@Body() dto: CreatePrayerMeetingDto, @Req() req: AdminRequest) { return this.service.createMeeting(dto, req.user.id); }
  @Get('meetings/:id') meeting(@Param('id', ParseUUIDPipe) id: string) { return this.service.meeting(id); }
  @Patch('meetings/:id') updateMeeting(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePrayerMeetingDto, @Req() req: AdminRequest) { return this.service.updateMeeting(id, dto, req.user.id); }
  @Patch('meetings/:id/status') statusMeeting(@Param('id', ParseUUIDPipe) id: string, @Body() dto: PrayerMeetingStatusDto, @Req() req: AdminRequest) { return this.service.statusMeeting(id, dto.status, req.user.id); }
  @Delete('meetings/:id') deleteMeeting(@Param('id', ParseUUIDPipe) id: string) { return this.service.deleteMeeting(id); }
}
