import { PrayerContentStatus, PrayerMeetingStatus } from '../entities/open-heavens.entity';
export declare class LocalizedTextDto {
    en?: string;
    ar?: string;
    de?: string;
}
export declare class CreatePrayerScheduleDto {
    title: LocalizedTextDto;
    description?: LocalizedTextDto;
    prayerDay: string;
    prayerTime: string;
    timezone: string;
    location?: LocalizedTextDto;
    meetingLink?: string;
    instructions?: LocalizedTextDto;
    displayOrder?: number;
    status?: PrayerContentStatus;
}
declare const UpdatePrayerScheduleDto_base: import("@nestjs/common").Type<Partial<CreatePrayerScheduleDto>>;
export declare class UpdatePrayerScheduleDto extends UpdatePrayerScheduleDto_base {
}
export declare class CreatePrayerGroupDto {
    name: LocalizedTextDto;
    description?: LocalizedTextDto;
    imageUrl?: string;
    joiningLink?: string;
    joiningInstructions?: LocalizedTextDto;
    additionalInformation?: LocalizedTextDto;
    displayOrder?: number;
    status?: PrayerContentStatus;
}
declare const UpdatePrayerGroupDto_base: import("@nestjs/common").Type<Partial<CreatePrayerGroupDto>>;
export declare class UpdatePrayerGroupDto extends UpdatePrayerGroupDto_base {
}
export declare class CreatePrayerMeetingDto {
    title: LocalizedTextDto;
    description?: LocalizedTextDto;
    meetingDate: string;
    startTime: string;
    endTime?: string;
    timezone: string;
    location?: LocalizedTextDto;
    meetingLink?: string;
    instructions?: LocalizedTextDto;
    displayOrder?: number;
    status?: PrayerMeetingStatus;
}
declare const UpdatePrayerMeetingDto_base: import("@nestjs/common").Type<Partial<CreatePrayerMeetingDto>>;
export declare class UpdatePrayerMeetingDto extends UpdatePrayerMeetingDto_base {
}
export {};
