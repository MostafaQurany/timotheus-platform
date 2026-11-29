"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LighthouseService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const lighthouse_link_entity_1 = require("../entities/lighthouse-link.entity");
const EMPTY_LOCALIZED_CONTENT = { en: '', ar: '', de: '' };
const REQUIRED_LANGUAGES = ['en', 'ar', 'de'];
let LighthouseService = class LighthouseService {
    constructor(linkRepository) {
        this.linkRepository = linkRepository;
    }
    async findPublished(query) {
        const [items, total] = await this.linkRepository.findAndCount({
            where: { status: lighthouse_link_entity_1.LighthouseLinkStatus.PUBLISHED },
            order: { sortOrder: 'ASC', id: 'ASC' },
            skip: (query.page - 1) * query.limit,
            take: query.limit,
        });
        return {
            success: true,
            message: 'LightHouse links retrieved successfully',
            data: {
                items: items.map((item) => this.toPublicLink(item)),
                meta: this.getPaginationMeta(query, total),
            },
        };
    }
    async findPublishedById(id) {
        const link = await this.linkRepository.findOne({
            where: { id, status: lighthouse_link_entity_1.LighthouseLinkStatus.PUBLISHED },
        });
        if (!link) {
            throw new common_1.NotFoundException('Published LightHouse link was not found');
        }
        return {
            success: true,
            message: 'LightHouse link retrieved successfully',
            data: this.toPublicLink(link),
        };
    }
    async findPublishedForHome() {
        const links = await this.linkRepository.find({
            where: { status: lighthouse_link_entity_1.LighthouseLinkStatus.PUBLISHED },
            order: { sortOrder: 'ASC', id: 'ASC' },
        });
        return links.map((link) => this.toPublicLink(link));
    }
    async findAllAdmin(query) {
        const [items, total] = await this.linkRepository.findAndCount({
            order: { sortOrder: 'ASC', id: 'ASC' },
            skip: (query.page - 1) * query.limit,
            take: query.limit,
        });
        return {
            data: items,
            meta: this.getPaginationMeta(query, total),
        };
    }
    async findOneAdmin(id) {
        const link = await this.linkRepository.findOne({ where: { id } });
        if (!link) {
            throw new common_1.NotFoundException('LightHouse link was not found');
        }
        return link;
    }
    async create(dto, createdBy) {
        const link = this.linkRepository.create({
            title: { ...EMPTY_LOCALIZED_CONTENT, ...dto.title },
            description: dto.description ?? null,
            icon: dto.icon ?? null,
            imageUrl: dto.imageUrl ?? null,
            destinationUrl: dto.destinationUrl ?? null,
            sortOrder: dto.sortOrder ?? 0,
            status: lighthouse_link_entity_1.LighthouseLinkStatus.DRAFT,
            createdBy,
        });
        return this.linkRepository.save(link);
    }
    async update(id, dto) {
        const link = await this.findOneAdmin(id);
        if (link.status === lighthouse_link_entity_1.LighthouseLinkStatus.ARCHIVED) {
            throw new common_1.BadRequestException('Archived LightHouse links cannot be edited');
        }
        if (dto.title) {
            link.title = { ...link.title, ...dto.title };
        }
        if (dto.description !== undefined) {
            link.description = dto.description;
        }
        if (dto.icon !== undefined) {
            link.icon = dto.icon;
        }
        if (dto.imageUrl !== undefined) {
            link.imageUrl = dto.imageUrl;
        }
        if (dto.destinationUrl !== undefined) {
            link.destinationUrl = dto.destinationUrl;
        }
        if (dto.sortOrder !== undefined) {
            link.sortOrder = dto.sortOrder;
        }
        if (link.status === lighthouse_link_entity_1.LighthouseLinkStatus.PUBLISHED) {
            this.validatePublishable(link);
        }
        return this.linkRepository.save(link);
    }
    async publish(id) {
        const link = await this.findOneAdmin(id);
        if (link.status === lighthouse_link_entity_1.LighthouseLinkStatus.ARCHIVED) {
            throw new common_1.BadRequestException('Archived LightHouse links cannot be published');
        }
        this.validatePublishable(link);
        link.status = lighthouse_link_entity_1.LighthouseLinkStatus.PUBLISHED;
        return this.linkRepository.save(link);
    }
    async unpublish(id) {
        const link = await this.findOneAdmin(id);
        if (link.status === lighthouse_link_entity_1.LighthouseLinkStatus.ARCHIVED) {
            throw new common_1.BadRequestException('Archived LightHouse links cannot be unpublished');
        }
        link.status = lighthouse_link_entity_1.LighthouseLinkStatus.DRAFT;
        return this.linkRepository.save(link);
    }
    async remove(id) {
        const link = await this.findOneAdmin(id);
        await this.linkRepository.remove(link);
        return { success: true };
    }
    validatePublishable(link) {
        for (const language of REQUIRED_LANGUAGES) {
            if (!link.title?.[language]?.trim()) {
                throw new common_1.BadRequestException(`A title in ${language} is required before publishing`);
            }
        }
        if (link.description &&
            REQUIRED_LANGUAGES.some((language) => !link.description?.[language]?.trim())) {
            throw new common_1.BadRequestException('Descriptions must be provided in English, Arabic, and German');
        }
        if (!this.isValidDestination(link.destinationUrl)) {
            throw new common_1.BadRequestException('A valid HTTP or HTTPS destination URL is required before publishing');
        }
    }
    isValidDestination(destination) {
        if (!destination) {
            return false;
        }
        try {
            const url = new URL(destination);
            return url.protocol === 'http:' || url.protocol === 'https:';
        }
        catch {
            return false;
        }
    }
    getPaginationMeta(query, total) {
        return {
            page: query.page,
            limit: query.limit,
            total,
            totalPages: Math.ceil(total / query.limit),
        };
    }
    toPublicLink(link) {
        return {
            id: link.id,
            title: link.title,
            description: link.description,
            icon: link.icon,
            imageUrl: link.imageUrl,
            destinationUrl: link.destinationUrl,
            sortOrder: link.sortOrder,
            status: link.status,
        };
    }
};
exports.LighthouseService = LighthouseService;
exports.LighthouseService = LighthouseService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(lighthouse_link_entity_1.LighthouseLinkEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], LighthouseService);
//# sourceMappingURL=lighthouse.service.js.map