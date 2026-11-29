import { Repository } from 'typeorm';
import { LighthouseLinksQueryDto } from '../dto/lighthouse-links-query.dto';
import { CreateLighthouseLinkDto } from '../dto/create-lighthouse-link.dto';
import { UpdateLighthouseLinkDto } from '../dto/update-lighthouse-link.dto';
import { LighthouseLinkEntity, LighthouseLinkStatus } from '../entities/lighthouse-link.entity';
export declare class LighthouseService {
    private readonly linkRepository;
    constructor(linkRepository: Repository<LighthouseLinkEntity>);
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
                status: LighthouseLinkStatus;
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
            status: LighthouseLinkStatus;
        };
    }>;
    findPublishedForHome(): Promise<{
        id: string;
        title: import("../entities/lighthouse-link.entity").LighthouseLocalizedContent;
        description: import("../entities/lighthouse-link.entity").LighthouseLocalizedContent;
        icon: string;
        imageUrl: string;
        destinationUrl: string;
        sortOrder: number;
        status: LighthouseLinkStatus;
    }[]>;
    findAllAdmin(query: LighthouseLinksQueryDto): Promise<{
        data: LighthouseLinkEntity[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    findOneAdmin(id: string): Promise<LighthouseLinkEntity>;
    create(dto: CreateLighthouseLinkDto, createdBy: string): Promise<LighthouseLinkEntity>;
    update(id: string, dto: UpdateLighthouseLinkDto): Promise<LighthouseLinkEntity>;
    publish(id: string): Promise<LighthouseLinkEntity>;
    unpublish(id: string): Promise<LighthouseLinkEntity>;
    remove(id: string): Promise<{
        success: boolean;
    }>;
    private validatePublishable;
    private isValidDestination;
    private getPaginationMeta;
    private toPublicLink;
}
