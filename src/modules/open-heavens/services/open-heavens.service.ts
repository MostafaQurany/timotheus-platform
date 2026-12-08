import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, Repository } from 'typeorm';
import {
  PrayerContentStatus,
  PrayerGroupEntity,
  PrayerMeetingEntity,
  PrayerMeetingStatus,
  PrayerScheduleEntity,
  LocalizedText,
} from '../entities/open-heavens.entity';
import {
  CreatePrayerGroupDto,
  CreatePrayerMeetingDto,
  CreatePrayerScheduleDto,
  UpdatePrayerGroupDto,
  UpdatePrayerMeetingDto,
  UpdatePrayerScheduleDto,
} from '../dto/open-heavens.dto';

const LANGUAGES = ['ar', 'en', 'de'] as const;
type Language = (typeof LANGUAGES)[number];

@Injectable()
export class OpenHeavensService {
  constructor(
    @InjectRepository(PrayerScheduleEntity) private schedules: Repository<PrayerScheduleEntity>,
    @InjectRepository(PrayerGroupEntity) private groups: Repository<PrayerGroupEntity>,
    @InjectRepository(PrayerMeetingEntity) private meetings: Repository<PrayerMeetingEntity>,
  ) {}

  private language(header?: string, query?: string): Language {
    const value = (query || header?.split(',')[0]?.split('-')[0] || 'en').toLowerCase();
    return LANGUAGES.includes(value as Language) ? (value as Language) : 'en';
  }

  private value(content: LocalizedText | null | undefined, language: Language) {
    if (!content) return null;
    const primary = content[language]?.trim();
    if (primary) return primary;
    return content.en?.trim() || content.ar?.trim() || content.de?.trim() || null;
  }

  async overview() {
    const [scheduleTotal, schedulePublished, scheduleHidden, groupTotal, groupPublished, meetingTotal, upcoming] =
      await Promise.all([
        this.schedules.count(),
        this.schedules.count({ where: { status: PrayerContentStatus.PUBLISHED } }),
        this.schedules.count({ where: { status: PrayerContentStatus.HIDDEN } }),
        this.groups.count(),
        this.groups.count({ where: { status: PrayerContentStatus.PUBLISHED } }),
        this.meetings.count(),
        this.meetings.count({ where: { status: PrayerMeetingStatus.PUBLISHED, meetingDate: MoreThanOrEqual(new Date().toISOString().slice(0, 10)) } }),
      ]);
    return { success: true, data: {
      totalPrayerSchedules: scheduleTotal,
      publishedSchedules: schedulePublished,
      hiddenSchedules: scheduleHidden,
      totalPrayerGroups: groupTotal,
      publishedGroups: groupPublished,
      totalPrayerMeetings: meetingTotal,
      upcomingMeetings: upcoming,
    } };
  }

  async publicOverview(header?: string, lang?: string) {
    const language = this.language(header, lang);
    const [schedules, groups, meetings] = await Promise.all([
      this.schedules.find({ where: { status: PrayerContentStatus.PUBLISHED }, order: { displayOrder: 'ASC', updatedAt: 'DESC' } }),
      this.groups.find({ where: { status: PrayerContentStatus.PUBLISHED }, order: { displayOrder: 'ASC', updatedAt: 'DESC' } }),
      this.meetings.find({ where: { status: PrayerMeetingStatus.PUBLISHED }, order: { meetingDate: 'ASC', startTime: 'ASC' } }),
    ]);
    return { success: true, data: { language, schedules: schedules.length, groups: groups.length, meetings: meetings.length } };
  }

  async publicSchedules(header?: string, lang?: string) {
    const language = this.language(header, lang);
    const rows = await this.schedules.find({ where: { status: PrayerContentStatus.PUBLISHED }, order: { displayOrder: 'ASC', prayerDay: 'ASC', prayerTime: 'ASC' } });
    return { success: true, data: rows.map((row) => ({
      ...row,
      title: this.value(row.title, language),
      description: this.value(row.description, language),
      location: this.value(row.location, language),
      instructions: this.value(row.instructions, language),
    })) };
  }

  async publicSchedule(id: string, header?: string, lang?: string) {
    const language = this.language(header, lang);
    const row = await this.schedules.findOne({ where: { id, status: PrayerContentStatus.PUBLISHED } });
    if (!row) throw new NotFoundException('Published prayer schedule was not found');
    return { success: true, data: {
      ...row, title: this.value(row.title, language), description: this.value(row.description, language),
      location: this.value(row.location, language), instructions: this.value(row.instructions, language),
    } };
  }

  async publicGroups(header?: string, lang?: string) {
    const language = this.language(header, lang);
    const rows = await this.groups.find({ where: { status: PrayerContentStatus.PUBLISHED }, order: { displayOrder: 'ASC', updatedAt: 'DESC' } });
    return { success: true, data: rows.map((row) => ({
      ...row, name: this.value(row.name, language), description: this.value(row.description, language),
      joiningInstructions: this.value(row.joiningInstructions, language),
      additionalInformation: this.value(row.additionalInformation, language),
    })) };
  }

  async publicGroup(id: string, header?: string, lang?: string) {
    const language = this.language(header, lang);
    const row = await this.groups.findOne({ where: { id, status: PrayerContentStatus.PUBLISHED } });
    if (!row) throw new NotFoundException('Published prayer group was not found');
    return { success: true, data: {
      ...row, name: this.value(row.name, language), description: this.value(row.description, language),
      joiningInstructions: this.value(row.joiningInstructions, language),
      additionalInformation: this.value(row.additionalInformation, language),
    } };
  }

  async publicMeetings(header?: string, lang?: string) {
    const language = this.language(header, lang);
    const rows = await this.meetings.find({ where: { status: PrayerMeetingStatus.PUBLISHED }, order: { meetingDate: 'ASC', startTime: 'ASC' } });
    return { success: true, data: rows.map((row) => this.publicMeetingRow(row, language)) };
  }

  async publicMeeting(id: string, header?: string, lang?: string) {
    const language = this.language(header, lang);
    const row = await this.meetings.findOne({ where: { id, status: PrayerMeetingStatus.PUBLISHED } });
    if (!row) throw new NotFoundException('Published prayer meeting was not found');
    return { success: true, data: this.publicMeetingRow(row, language) };
  }

  private publicMeetingRow(row: PrayerMeetingEntity, language: Language) {
    return { ...row, title: this.value(row.title, language), description: this.value(row.description, language),
      location: this.value(row.location, language), instructions: this.value(row.instructions, language) };
  }

  listSchedules() { return this.schedules.find({ order: { displayOrder: 'ASC', updatedAt: 'DESC' } }); }
  listGroups() { return this.groups.find({ order: { displayOrder: 'ASC', updatedAt: 'DESC' } }); }
  listMeetings() { return this.meetings.find({ order: { meetingDate: 'ASC', startTime: 'ASC' } }); }
  async schedule(id: string) { const row = await this.schedules.findOne({ where: { id } }); if (!row) throw new NotFoundException(); return row; }
  async group(id: string) { const row = await this.groups.findOne({ where: { id } }); if (!row) throw new NotFoundException(); return row; }
  async meeting(id: string) { const row = await this.meetings.findOne({ where: { id } }); if (!row) throw new NotFoundException(); return row; }

  async createSchedule(dto: CreatePrayerScheduleDto, userId: string) {
    if (!this.localizedHasValue(dto.title)) throw new BadRequestException('Schedule title is required');
    const row = this.schedules.create({ ...dto, title: dto.title, displayOrder: dto.displayOrder ?? 0, status: dto.status ?? PrayerContentStatus.DRAFT, createdBy: userId, updatedBy: userId, timezone: dto.timezone });
    return { success: true, data: await this.schedules.save(row) };
  }
  async updateSchedule(id: string, dto: UpdatePrayerScheduleDto, userId: string) {
    const row = await this.schedule(id); Object.assign(row, dto, { updatedBy: userId });
    if (row.status === PrayerContentStatus.PUBLISHED) this.validateSchedule(row);
    return { success: true, data: await this.schedules.save(row) };
  }
  async statusSchedule(id: string, status: PrayerContentStatus, userId: string) {
    const row = await this.schedule(id); if (status === PrayerContentStatus.PUBLISHED) this.validateSchedule(row);
    row.status = status; row.updatedBy = userId; return { success: true, data: await this.schedules.save(row) };
  }
  async deleteSchedule(id: string) { const row = await this.schedule(id); await this.schedules.remove(row); return { success: true }; }

  async createGroup(dto: CreatePrayerGroupDto, userId: string) {
    if (!this.localizedHasValue(dto.name)) throw new BadRequestException('Group name is required');
    const row = this.groups.create({ ...dto, displayOrder: dto.displayOrder ?? 0, status: dto.status ?? PrayerContentStatus.DRAFT, createdBy: userId, updatedBy: userId });
    return { success: true, data: await this.groups.save(row) };
  }
  async updateGroup(id: string, dto: UpdatePrayerGroupDto, userId: string) {
    const row = await this.group(id); Object.assign(row, dto, { updatedBy: userId });
    if (row.status === PrayerContentStatus.PUBLISHED && !this.localizedHasValue(row.name)) throw new BadRequestException('Group name is required');
    return { success: true, data: await this.groups.save(row) };
  }
  async statusGroup(id: string, status: PrayerContentStatus, userId: string) {
    const row = await this.group(id); if (status === PrayerContentStatus.PUBLISHED && !this.localizedHasValue(row.name)) throw new BadRequestException('Group name is required');
    row.status = status; row.updatedBy = userId; return { success: true, data: await this.groups.save(row) };
  }
  async deleteGroup(id: string) { const row = await this.group(id); await this.groups.remove(row); return { success: true }; }

  async createMeeting(dto: CreatePrayerMeetingDto, userId: string) {
    if (!this.localizedHasValue(dto.title)) throw new BadRequestException('Meeting title is required');
    this.validateEndTime(dto.startTime, dto.endTime);
    const row = this.meetings.create({ ...dto, displayOrder: dto.displayOrder ?? 0, status: dto.status ?? PrayerMeetingStatus.DRAFT, createdBy: userId, updatedBy: userId });
    return { success: true, data: await this.meetings.save(row) };
  }
  async updateMeeting(id: string, dto: UpdatePrayerMeetingDto, userId: string) {
    const row = await this.meeting(id); Object.assign(row, dto, { updatedBy: userId });
    this.validateEndTime(row.startTime, row.endTime);
    if (row.status === PrayerMeetingStatus.PUBLISHED) this.validateMeeting(row);
    return { success: true, data: await this.meetings.save(row) };
  }
  async statusMeeting(id: string, status: PrayerMeetingStatus, userId: string) {
    const row = await this.meeting(id); if (status === PrayerMeetingStatus.PUBLISHED) this.validateMeeting(row);
    row.status = status; row.updatedBy = userId; return { success: true, data: await this.meetings.save(row) };
  }
  async deleteMeeting(id: string) { const row = await this.meeting(id); await this.meetings.remove(row); return { success: true }; }

  private localizedHasValue(value: LocalizedText | null | undefined) {
    return Boolean(value && LANGUAGES.some((language) => value[language]?.trim()));
  }
  private validateSchedule(row: PrayerScheduleEntity) {
    if (!this.localizedHasValue(row.title) || !row.prayerDay?.trim() || !row.prayerTime?.trim()) throw new BadRequestException('Published schedule requires title, prayer day, and prayer time');
  }
  private validateMeeting(row: PrayerMeetingEntity) {
    if (!this.localizedHasValue(row.title) || !row.meetingDate || !row.startTime) throw new BadRequestException('Published meeting requires title, date, and start time');
  }
  private validateEndTime(startTime: string, endTime?: string | null) {
    if (endTime && endTime <= startTime) throw new BadRequestException('Meeting end time must be later than start time');
  }
}
