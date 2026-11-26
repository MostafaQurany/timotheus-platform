import { ProgramsService } from '../../programs/services/programs.service';
export declare class HomeService {
    private readonly programsService;
    constructor(programsService: ProgramsService);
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
                link: string;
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
