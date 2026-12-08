import { AdminRequest } from '../../admin/types/admin-request.type';
import { CreatePrayerGroupDto, CreatePrayerMeetingDto, CreatePrayerScheduleDto, UpdatePrayerGroupDto, UpdatePrayerMeetingDto, UpdatePrayerScheduleDto } from '../dto/open-heavens.dto';
import { PrayerContentStatusDto, PrayerMeetingStatusDto } from '../dto/status.dto';
import { OpenHeavensService } from '../services/open-heavens.service';
export declare class AdminOpenHeavensController {
    private readonly service;
    constructor(service: OpenHeavensService);
    overview(): Promise<{
        success: boolean;
        data: {
            totalPrayerSchedules: number;
            publishedSchedules: number;
            hiddenSchedules: number;
            totalPrayerGroups: number;
            publishedGroups: number;
            totalPrayerMeetings: number;
            upcomingMeetings: number;
        };
    }>;
    schedules(): Promise<{
        success: boolean;
        data: import("../entities/open-heavens.entity").PrayerScheduleEntity[];
    }>;
    createSchedule(dto: CreatePrayerScheduleDto, req: AdminRequest): Promise<{
        success: boolean;
        data: import("../entities/open-heavens.entity").PrayerScheduleEntity;
    }>;
    schedule(id: string): Promise<import("../entities/open-heavens.entity").PrayerScheduleEntity>;
    updateSchedule(id: string, dto: UpdatePrayerScheduleDto, req: AdminRequest): Promise<{
        success: boolean;
        data: import("../entities/open-heavens.entity").PrayerScheduleEntity;
    }>;
    statusSchedule(id: string, dto: PrayerContentStatusDto, req: AdminRequest): Promise<{
        success: boolean;
        data: import("../entities/open-heavens.entity").PrayerScheduleEntity;
    }>;
    deleteSchedule(id: string): Promise<{
        success: boolean;
    }>;
    groups(): Promise<{
        success: boolean;
        data: import("../entities/open-heavens.entity").PrayerGroupEntity[];
    }>;
    createGroup(dto: CreatePrayerGroupDto, req: AdminRequest): Promise<{
        success: boolean;
        data: import("../entities/open-heavens.entity").PrayerGroupEntity;
    }>;
    group(id: string): Promise<import("../entities/open-heavens.entity").PrayerGroupEntity>;
    updateGroup(id: string, dto: UpdatePrayerGroupDto, req: AdminRequest): Promise<{
        success: boolean;
        data: import("../entities/open-heavens.entity").PrayerGroupEntity;
    }>;
    statusGroup(id: string, dto: PrayerContentStatusDto, req: AdminRequest): Promise<{
        success: boolean;
        data: import("../entities/open-heavens.entity").PrayerGroupEntity;
    }>;
    deleteGroup(id: string): Promise<{
        success: boolean;
    }>;
    meetings(): Promise<{
        success: boolean;
        data: import("../entities/open-heavens.entity").PrayerMeetingEntity[];
    }>;
    createMeeting(dto: CreatePrayerMeetingDto, req: AdminRequest): Promise<{
        success: boolean;
        data: import("../entities/open-heavens.entity").PrayerMeetingEntity;
    }>;
    meeting(id: string): Promise<import("../entities/open-heavens.entity").PrayerMeetingEntity>;
    updateMeeting(id: string, dto: UpdatePrayerMeetingDto, req: AdminRequest): Promise<{
        success: boolean;
        data: import("../entities/open-heavens.entity").PrayerMeetingEntity;
    }>;
    statusMeeting(id: string, dto: PrayerMeetingStatusDto, req: AdminRequest): Promise<{
        success: boolean;
        data: import("../entities/open-heavens.entity").PrayerMeetingEntity;
    }>;
    deleteMeeting(id: string): Promise<{
        success: boolean;
    }>;
}
