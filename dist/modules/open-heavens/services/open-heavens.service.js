"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenHeavensService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const open_heavens_entity_1 = require("../entities/open-heavens.entity");
const LANGUAGES = ['ar', 'en', 'de'];
let OpenHeavensService = class OpenHeavensService {
    constructor(schedules, groups, meetings) {
        this.schedules = schedules;
        this.groups = groups;
        this.meetings = meetings;
    }
    language(header, query) {
        const value = (query || header?.split(',')[0]?.split('-')[0] || 'en').toLowerCase();
        return LANGUAGES.includes(value) ? value : 'en';
    }
    value(content, language) {
        if (!content)
            return null;
        const primary = content[language]?.trim();
        if (primary)
            return primary;
        return content.en?.trim() || content.ar?.trim() || content.de?.trim() || null;
    }
    async overview() {
        const [scheduleTotal, schedulePublished, scheduleHidden, groupTotal, groupPublished, meetingTotal, upcoming] = await Promise.all([
            this.schedules.count(),
            this.schedules.count({ where: { status: open_heavens_entity_1.PrayerContentStatus.PUBLISHED } }),
            this.schedules.count({ where: { status: open_heavens_entity_1.PrayerContentStatus.HIDDEN } }),
            this.groups.count(),
            this.groups.count({ where: { status: open_heavens_entity_1.PrayerContentStatus.PUBLISHED } }),
            this.meetings.count(),
            this.meetings.count({ where: { status: open_heavens_entity_1.PrayerMeetingStatus.PUBLISHED, meetingDate: (0, typeorm_2.MoreThanOrEqual)(new Date().toISOString().slice(0, 10)) } }),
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
    async publicOverview(header, lang) {
        const language = this.language(header, lang);
        const [schedules, groups, meetings] = await Promise.all([
            this.schedules.find({ where: { status: open_heavens_entity_1.PrayerContentStatus.PUBLISHED }, order: { displayOrder: 'ASC', updatedAt: 'DESC' } }),
            this.groups.find({ where: { status: open_heavens_entity_1.PrayerContentStatus.PUBLISHED }, order: { displayOrder: 'ASC', updatedAt: 'DESC' } }),
            this.meetings.find({ where: { status: open_heavens_entity_1.PrayerMeetingStatus.PUBLISHED }, order: { meetingDate: 'ASC', startTime: 'ASC' } }),
        ]);
        return { success: true, data: { language, schedules: schedules.length, groups: groups.length, meetings: meetings.length } };
    }
    async publicSchedules(header, lang) {
        const language = this.language(header, lang);
        const rows = await this.schedules.find({ where: { status: open_heavens_entity_1.PrayerContentStatus.PUBLISHED }, order: { displayOrder: 'ASC', prayerDay: 'ASC', prayerTime: 'ASC' } });
        return { success: true, data: rows.map((row) => ({
                ...row,
                title: this.value(row.title, language),
                description: this.value(row.description, language),
                location: this.value(row.location, language),
                instructions: this.value(row.instructions, language),
            })) };
    }
    async publicSchedule(id, header, lang) {
        const language = this.language(header, lang);
        const row = await this.schedules.findOne({ where: { id, status: open_heavens_entity_1.PrayerContentStatus.PUBLISHED } });
        if (!row)
            throw new common_1.NotFoundException('Published prayer schedule was not found');
        return { success: true, data: {
                ...row, title: this.value(row.title, language), description: this.value(row.description, language),
                location: this.value(row.location, language), instructions: this.value(row.instructions, language),
            } };
    }
    async publicGroups(header, lang) {
        const language = this.language(header, lang);
        const rows = await this.groups.find({ where: { status: open_heavens_entity_1.PrayerContentStatus.PUBLISHED }, order: { displayOrder: 'ASC', updatedAt: 'DESC' } });
        return { success: true, data: rows.map((row) => ({
                ...row, name: this.value(row.name, language), description: this.value(row.description, language),
                joiningInstructions: this.value(row.joiningInstructions, language),
                additionalInformation: this.value(row.additionalInformation, language),
            })) };
    }
    async publicGroup(id, header, lang) {
        const language = this.language(header, lang);
        const row = await this.groups.findOne({ where: { id, status: open_heavens_entity_1.PrayerContentStatus.PUBLISHED } });
        if (!row)
            throw new common_1.NotFoundException('Published prayer group was not found');
        return { success: true, data: {
                ...row, name: this.value(row.name, language), description: this.value(row.description, language),
                joiningInstructions: this.value(row.joiningInstructions, language),
                additionalInformation: this.value(row.additionalInformation, language),
            } };
    }
    async publicMeetings(header, lang) {
        const language = this.language(header, lang);
        const rows = await this.meetings.find({ where: { status: open_heavens_entity_1.PrayerMeetingStatus.PUBLISHED }, order: { meetingDate: 'ASC', startTime: 'ASC' } });
        return { success: true, data: rows.map((row) => this.publicMeetingRow(row, language)) };
    }
    async publicMeeting(id, header, lang) {
        const language = this.language(header, lang);
        const row = await this.meetings.findOne({ where: { id, status: open_heavens_entity_1.PrayerMeetingStatus.PUBLISHED } });
        if (!row)
            throw new common_1.NotFoundException('Published prayer meeting was not found');
        return { success: true, data: this.publicMeetingRow(row, language) };
    }
    publicMeetingRow(row, language) {
        return { ...row, title: this.value(row.title, language), description: this.value(row.description, language),
            location: this.value(row.location, language), instructions: this.value(row.instructions, language) };
    }
    listSchedules() { return this.schedules.find({ order: { displayOrder: 'ASC', updatedAt: 'DESC' } }); }
    listGroups() { return this.groups.find({ order: { displayOrder: 'ASC', updatedAt: 'DESC' } }); }
    listMeetings() { return this.meetings.find({ order: { meetingDate: 'ASC', startTime: 'ASC' } }); }
    async schedule(id) { const row = await this.schedules.findOne({ where: { id } }); if (!row)
        throw new common_1.NotFoundException(); return row; }
    async group(id) { const row = await this.groups.findOne({ where: { id } }); if (!row)
        throw new common_1.NotFoundException(); return row; }
    async meeting(id) { const row = await this.meetings.findOne({ where: { id } }); if (!row)
        throw new common_1.NotFoundException(); return row; }
    async createSchedule(dto, userId) {
        if (!this.localizedHasValue(dto.title))
            throw new common_1.BadRequestException('Schedule title is required');
        const row = this.schedules.create({ ...dto, title: dto.title, displayOrder: dto.displayOrder ?? 0, status: dto.status ?? open_heavens_entity_1.PrayerContentStatus.DRAFT, createdBy: userId, updatedBy: userId, timezone: dto.timezone });
        return { success: true, data: await this.schedules.save(row) };
    }
    async updateSchedule(id, dto, userId) {
        const row = await this.schedule(id);
        Object.assign(row, dto, { updatedBy: userId });
        if (row.status === open_heavens_entity_1.PrayerContentStatus.PUBLISHED)
            this.validateSchedule(row);
        return { success: true, data: await this.schedules.save(row) };
    }
    async statusSchedule(id, status, userId) {
        const row = await this.schedule(id);
        if (status === open_heavens_entity_1.PrayerContentStatus.PUBLISHED)
            this.validateSchedule(row);
        row.status = status;
        row.updatedBy = userId;
        return { success: true, data: await this.schedules.save(row) };
    }
    async deleteSchedule(id) { const row = await this.schedule(id); await this.schedules.remove(row); return { success: true }; }
    async createGroup(dto, userId) {
        if (!this.localizedHasValue(dto.name))
            throw new common_1.BadRequestException('Group name is required');
        const row = this.groups.create({ ...dto, displayOrder: dto.displayOrder ?? 0, status: dto.status ?? open_heavens_entity_1.PrayerContentStatus.DRAFT, createdBy: userId, updatedBy: userId });
        return { success: true, data: await this.groups.save(row) };
    }
    async updateGroup(id, dto, userId) {
        const row = await this.group(id);
        Object.assign(row, dto, { updatedBy: userId });
        if (row.status === open_heavens_entity_1.PrayerContentStatus.PUBLISHED && !this.localizedHasValue(row.name))
            throw new common_1.BadRequestException('Group name is required');
        return { success: true, data: await this.groups.save(row) };
    }
    async statusGroup(id, status, userId) {
        const row = await this.group(id);
        if (status === open_heavens_entity_1.PrayerContentStatus.PUBLISHED && !this.localizedHasValue(row.name))
            throw new common_1.BadRequestException('Group name is required');
        row.status = status;
        row.updatedBy = userId;
        return { success: true, data: await this.groups.save(row) };
    }
    async deleteGroup(id) { const row = await this.group(id); await this.groups.remove(row); return { success: true }; }
    async createMeeting(dto, userId) {
        if (!this.localizedHasValue(dto.title))
            throw new common_1.BadRequestException('Meeting title is required');
        this.validateEndTime(dto.startTime, dto.endTime);
        const row = this.meetings.create({ ...dto, displayOrder: dto.displayOrder ?? 0, status: dto.status ?? open_heavens_entity_1.PrayerMeetingStatus.DRAFT, createdBy: userId, updatedBy: userId });
        return { success: true, data: await this.meetings.save(row) };
    }
    async updateMeeting(id, dto, userId) {
        const row = await this.meeting(id);
        Object.assign(row, dto, { updatedBy: userId });
        this.validateEndTime(row.startTime, row.endTime);
        if (row.status === open_heavens_entity_1.PrayerMeetingStatus.PUBLISHED)
            this.validateMeeting(row);
        return { success: true, data: await this.meetings.save(row) };
    }
    async statusMeeting(id, status, userId) {
        const row = await this.meeting(id);
        if (status === open_heavens_entity_1.PrayerMeetingStatus.PUBLISHED)
            this.validateMeeting(row);
        row.status = status;
        row.updatedBy = userId;
        return { success: true, data: await this.meetings.save(row) };
    }
    async deleteMeeting(id) { const row = await this.meeting(id); await this.meetings.remove(row); return { success: true }; }
    localizedHasValue(value) {
        return Boolean(value && LANGUAGES.some((language) => value[language]?.trim()));
    }
    validateSchedule(row) {
        if (!this.localizedHasValue(row.title) || !row.prayerDay?.trim() || !row.prayerTime?.trim())
            throw new common_1.BadRequestException('Published schedule requires title, prayer day, and prayer time');
    }
    validateMeeting(row) {
        if (!this.localizedHasValue(row.title) || !row.meetingDate || !row.startTime)
            throw new common_1.BadRequestException('Published meeting requires title, date, and start time');
    }
    validateEndTime(startTime, endTime) {
        if (endTime && endTime <= startTime)
            throw new common_1.BadRequestException('Meeting end time must be later than start time');
    }
};
exports.OpenHeavensService = OpenHeavensService;
exports.OpenHeavensService = OpenHeavensService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(open_heavens_entity_1.PrayerScheduleEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(open_heavens_entity_1.PrayerGroupEntity)),
    __param(2, (0, typeorm_1.InjectRepository)(open_heavens_entity_1.PrayerMeetingEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], OpenHeavensService);
//# sourceMappingURL=open-heavens.service.js.map