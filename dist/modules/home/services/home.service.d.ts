import { ProgramsService } from '../../programs/services/programs.service';
import { LighthouseService } from '../../lighthouse/services/lighthouse.service';
export declare class HomeService {
    private readonly programsService;
    private readonly lighthouseService;
    constructor(programsService: ProgramsService, lighthouseService: LighthouseService);
    getHomeDashboardData(lang?: string): Promise<{
        success: boolean;
        data: {
            academyInfo: {
                name: string;
                tagline: string;
                description: string;
                pillars: {
                    code: string;
                    title: string;
                    subtitle: string;
                }[];
            };
            featuredVideo: {
                title: string;
                subtitle: string;
                sourceText: string;
                videoUrl: string;
                thumbnailUrl: string;
            };
            programs: {
                id: string;
                type: import("../../programs/entities/program.entity").ProgramType;
                title: {
                    en: string;
                    ar: string;
                    de: string;
                };
                description: {
                    en: string;
                    ar: string;
                    de: string;
                };
                coverImageUrl: string;
                actionRoute: string;
            }[];
            languageSchoolBanner: {
                title: string;
                subtitle: string;
                imageUrl: string;
                route: string;
            };
            lighthouse: {
                title: string;
                subtitle: string;
                actionText: string;
                imageUrl: string;
                links: {
                    id: string;
                    title: import("../../lighthouse/entities/lighthouse-link.entity").LighthouseLocalizedContent;
                    description: import("../../lighthouse/entities/lighthouse-link.entity").LighthouseLocalizedContent;
                    icon: string;
                    imageUrl: string;
                    destinationUrl: string;
                    sortOrder: number;
                    status: import("../../lighthouse/entities/lighthouse-link.entity").LighthouseLinkStatus;
                }[];
            };
            aiAssistant: {
                title: string;
                description: string;
                route: string;
            };
            eventsCoverage: {
                title: string;
                description: string;
                route: string;
            };
            prayer: {
                title: string;
                options: string[];
                route: string;
            };
            bible: {
                title: string;
                route: string;
            };
        };
    }>;
}
