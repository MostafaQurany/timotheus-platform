import { OpenHeavensService } from '../services/open-heavens.service';
export declare class OpenHeavensController {
    private readonly service;
    constructor(service: OpenHeavensService);
    overview(header?: string, lang?: string): Promise<{
        success: boolean;
        data: {
            language: "en" | "ar" | "de";
            schedules: number;
            groups: number;
            meetings: number;
        };
    }>;
    schedules(header?: string, lang?: string): Promise<{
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
            status: import("../entities/open-heavens.entity").PrayerContentStatus;
            createdBy: string;
            updatedBy: string | null;
            createdAt: Date;
            updatedAt: Date;
        }[];
    }>;
    schedule(id: string, header?: string, lang?: string): Promise<{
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
            status: import("../entities/open-heavens.entity").PrayerContentStatus;
            createdBy: string;
            updatedBy: string | null;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    groups(header?: string, lang?: string): Promise<{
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
            status: import("../entities/open-heavens.entity").PrayerContentStatus;
            createdBy: string;
            updatedBy: string | null;
            createdAt: Date;
            updatedAt: Date;
        }[];
    }>;
    group(id: string, header?: string, lang?: string): Promise<{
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
            status: import("../entities/open-heavens.entity").PrayerContentStatus;
            createdBy: string;
            updatedBy: string | null;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    meetings(header?: string, lang?: string): Promise<{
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
            status: import("../entities/open-heavens.entity").PrayerMeetingStatus;
            createdBy: string;
            updatedBy: string | null;
            createdAt: Date;
            updatedAt: Date;
        }[];
    }>;
    meeting(id: string, header?: string, lang?: string): Promise<{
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
            status: import("../entities/open-heavens.entity").PrayerMeetingStatus;
            createdBy: string;
            updatedBy: string | null;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
}
