import { Repository } from 'typeorm';
import { PrayerContentStatus, PrayerGroupEntity, PrayerMeetingEntity, PrayerMeetingStatus, PrayerScheduleEntity } from '../entities/open-heavens.entity';
import { CreatePrayerGroupDto, CreatePrayerMeetingDto, CreatePrayerScheduleDto, UpdatePrayerGroupDto, UpdatePrayerMeetingDto, UpdatePrayerScheduleDto } from '../dto/open-heavens.dto';
export declare class OpenHeavensService {
    private schedules;
    private groups;
    private meetings;
    constructor(schedules: Repository<PrayerScheduleEntity>, groups: Repository<PrayerGroupEntity>, meetings: Repository<PrayerMeetingEntity>);
    private language;
    private value;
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
    publicOverview(header?: string, lang?: string): Promise<{
        success: boolean;
        data: {
            language: "en" | "ar" | "de";
            schedules: number;
            groups: number;
            meetings: number;
        };
    }>;
    publicSchedules(header?: string, lang?: string): Promise<{
        success: boolean;
        data: {
            title: string;
            description: string;
            location: string;
            instructions: string;
            id: string;
            prayerDay: string;
            prayerTime: string;
            timezone: string;
            meetingLink: string | null;
            displayOrder: number;
            status: PrayerContentStatus;
            createdBy: string;
            updatedBy: string | null;
            createdAt: Date;
            updatedAt: Date;
        }[];
    }>;
    publicSchedule(id: string, header?: string, lang?: string): Promise<{
        success: boolean;
        data: {
            title: string;
            description: string;
            location: string;
            instructions: string;
            id: string;
            prayerDay: string;
            prayerTime: string;
            timezone: string;
            meetingLink: string | null;
            displayOrder: number;
            status: PrayerContentStatus;
            createdBy: string;
            updatedBy: string | null;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    publicGroups(header?: string, lang?: string): Promise<{
        success: boolean;
        data: {
            name: string;
            description: string;
            joiningInstructions: string;
            additionalInformation: string;
            id: string;
            imageUrl: string | null;
            joiningLink: string | null;
            displayOrder: number;
            status: PrayerContentStatus;
            createdBy: string;
            updatedBy: string | null;
            createdAt: Date;
            updatedAt: Date;
        }[];
    }>;
    publicGroup(id: string, header?: string, lang?: string): Promise<{
        success: boolean;
        data: {
            name: string;
            description: string;
            joiningInstructions: string;
            additionalInformation: string;
            id: string;
            imageUrl: string | null;
            joiningLink: string | null;
            displayOrder: number;
            status: PrayerContentStatus;
            createdBy: string;
            updatedBy: string | null;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    publicMeetings(header?: string, lang?: string): Promise<{
        success: boolean;
        data: {
            title: string;
            description: string;
            location: string;
            instructions: string;
            id: string;
            meetingDate: string;
            startTime: string;
            endTime: string | null;
            timezone: string;
            meetingLink: string | null;
            displayOrder: number;
            status: PrayerMeetingStatus;
            createdBy: string;
            updatedBy: string | null;
            createdAt: Date;
            updatedAt: Date;
        }[];
    }>;
    publicMeeting(id: string, header?: string, lang?: string): Promise<{
        success: boolean;
        data: {
            title: string;
            description: string;
            location: string;
            instructions: string;
            id: string;
            meetingDate: string;
            startTime: string;
            endTime: string | null;
            timezone: string;
            meetingLink: string | null;
            displayOrder: number;
            status: PrayerMeetingStatus;
            createdBy: string;
            updatedBy: string | null;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    private publicMeetingRow;
    listSchedules(): Promise<PrayerScheduleEntity[]>;
    listGroups(): Promise<PrayerGroupEntity[]>;
    listMeetings(): Promise<PrayerMeetingEntity[]>;
    schedule(id: string): Promise<PrayerScheduleEntity>;
    group(id: string): Promise<PrayerGroupEntity>;
    meeting(id: string): Promise<PrayerMeetingEntity>;
    createSchedule(dto: CreatePrayerScheduleDto, userId: string): Promise<{
        success: boolean;
        data: PrayerScheduleEntity;
    }>;
    updateSchedule(id: string, dto: UpdatePrayerScheduleDto, userId: string): Promise<{
        success: boolean;
        data: PrayerScheduleEntity;
    }>;
    statusSchedule(id: string, status: PrayerContentStatus, userId: string): Promise<{
        success: boolean;
        data: PrayerScheduleEntity;
    }>;
    deleteSchedule(id: string): Promise<{
        success: boolean;
    }>;
    createGroup(dto: CreatePrayerGroupDto, userId: string): Promise<{
        success: boolean;
        data: PrayerGroupEntity;
    }>;
    updateGroup(id: string, dto: UpdatePrayerGroupDto, userId: string): Promise<{
        success: boolean;
        data: PrayerGroupEntity;
    }>;
    statusGroup(id: string, status: PrayerContentStatus, userId: string): Promise<{
        success: boolean;
        data: PrayerGroupEntity;
    }>;
    deleteGroup(id: string): Promise<{
        success: boolean;
    }>;
    createMeeting(dto: CreatePrayerMeetingDto, userId: string): Promise<{
        success: boolean;
        data: PrayerMeetingEntity;
    }>;
    updateMeeting(id: string, dto: UpdatePrayerMeetingDto, userId: string): Promise<{
        success: boolean;
        data: PrayerMeetingEntity;
    }>;
    statusMeeting(id: string, status: PrayerMeetingStatus, userId: string): Promise<{
        success: boolean;
        data: PrayerMeetingEntity;
    }>;
    deleteMeeting(id: string): Promise<{
        success: boolean;
    }>;
    private localizedHasValue;
    private validateSchedule;
    private validateMeeting;
    private validateEndTime;
}
