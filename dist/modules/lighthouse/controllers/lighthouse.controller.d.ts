import { LighthouseLinksQueryDto } from '../dto/lighthouse-links-query.dto';
import { LighthouseService } from '../services/lighthouse.service';
export declare class LighthouseController {
    private readonly lighthouseService;
    constructor(lighthouseService: LighthouseService);
    findPublished(query: LighthouseLinksQueryDto): Promise<{
        success: boolean;
        message: string;
        data: {
            items: {
                id: string;
                title: import("../entities/lighthouse-link.entity").LighthouseLocalizedContent;
                description: import("../entities/lighthouse-link.entity").LighthouseLocalizedContent;
                icon: string;
                imageUrl: string;
                destinationUrl: string;
                sortOrder: number;
                status: import("../entities/lighthouse-link.entity").LighthouseLinkStatus;
            }[];
            meta: {
                page: number;
                limit: number;
                total: number;
                totalPages: number;
            };
        };
    }>;
    findPublishedById(id: string): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            title: import("../entities/lighthouse-link.entity").LighthouseLocalizedContent;
            description: import("../entities/lighthouse-link.entity").LighthouseLocalizedContent;
            icon: string;
            imageUrl: string;
            destinationUrl: string;
            sortOrder: number;
            status: import("../entities/lighthouse-link.entity").LighthouseLinkStatus;
        };
    }>;
}
