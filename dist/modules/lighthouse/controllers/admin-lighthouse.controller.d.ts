import { AdminRequest } from '../../admin/types/admin-request.type';
import { CreateLighthouseLinkDto } from '../dto/create-lighthouse-link.dto';
import { LighthouseLinksQueryDto } from '../dto/lighthouse-links-query.dto';
import { UpdateLighthouseLinkDto } from '../dto/update-lighthouse-link.dto';
import { LighthouseImageStorageService } from '../services/lighthouse-image-storage.service';
import { LighthouseService } from '../services/lighthouse.service';
export declare class AdminLighthouseController {
    private readonly lighthouseService;
    private readonly imageStorageService;
    constructor(lighthouseService: LighthouseService, imageStorageService: LighthouseImageStorageService);
    findAll(query: LighthouseLinksQueryDto): Promise<{
        data: import("../entities/lighthouse-link.entity").LighthouseLinkEntity[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<import("../entities/lighthouse-link.entity").LighthouseLinkEntity>;
    create(dto: CreateLighthouseLinkDto, request: AdminRequest): Promise<import("../entities/lighthouse-link.entity").LighthouseLinkEntity>;
    uploadImage(file: {
        mimetype: string;
        buffer: Buffer;
    } | undefined): Promise<{
        imageUrl: string;
    }>;
    update(id: string, dto: UpdateLighthouseLinkDto): Promise<import("../entities/lighthouse-link.entity").LighthouseLinkEntity>;
    publish(id: string): Promise<import("../entities/lighthouse-link.entity").LighthouseLinkEntity>;
    unpublish(id: string): Promise<import("../entities/lighthouse-link.entity").LighthouseLinkEntity>;
    remove(id: string): Promise<{
        success: boolean;
    }>;
}
