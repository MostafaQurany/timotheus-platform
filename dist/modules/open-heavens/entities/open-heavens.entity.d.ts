export type LocalizedText = {
    en?: string;
    ar?: string;
    de?: string;
};
export declare enum PrayerContentStatus {
    DRAFT = "DRAFT",
    PUBLISHED = "PUBLISHED",
    HIDDEN = "HIDDEN"
}
export declare enum PrayerMeetingStatus {
    DRAFT = "DRAFT",
    PUBLISHED = "PUBLISHED",
    HIDDEN = "HIDDEN",
    COMPLETED = "COMPLETED",
    CANCELLED = "CANCELLED"
}
export declare class PrayerScheduleEntity {
    id: string;
    title: LocalizedText;
    description: LocalizedText | null;
    prayerDay: string;
    prayerTime: string;
    timezone: string;
    location: LocalizedText | null;
    meetingLink: string | null;
    instructions: LocalizedText | null;
    displayOrder: number;
    status: PrayerContentStatus;
    createdBy: string;
    updatedBy: string | null;
    createdAt: Date;
    updatedAt: Date;
}
export declare class PrayerGroupEntity {
    id: string;
    name: LocalizedText;
    description: LocalizedText | null;
    imageUrl: string | null;
    joiningLink: string | null;
    joiningInstructions: LocalizedText | null;
    additionalInformation: LocalizedText | null;
    displayOrder: number;
    status: PrayerContentStatus;
    createdBy: string;
    updatedBy: string | null;
    createdAt: Date;
    updatedAt: Date;
}
export declare class PrayerMeetingEntity {
    id: string;
    title: LocalizedText;
    description: LocalizedText | null;
    meetingDate: string;
    startTime: string;
    endTime: string | null;
    timezone: string;
    location: LocalizedText | null;
    meetingLink: string | null;
    instructions: LocalizedText | null;
    displayOrder: number;
    status: PrayerMeetingStatus;
    createdBy: string;
    updatedBy: string | null;
    createdAt: Date;
    updatedAt: Date;
}
