"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const lighthouse_link_entity_1 = require("../entities/lighthouse-link.entity");
const lighthouse_service_1 = require("./lighthouse.service");
describe('LighthouseService', () => {
    let service;
    let repository;
    beforeEach(() => {
        repository = {
            findAndCount: jest.fn(),
            findOne: jest.fn(),
            find: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            remove: jest.fn(),
        };
        service = new lighthouse_service_1.LighthouseService(repository);
    });
    it('only queries published links for the public list', async () => {
        repository.findAndCount.mockResolvedValue([[], 0]);
        await service.findPublished({ page: 1, limit: 20 });
        expect(repository.findAndCount).toHaveBeenCalledWith(expect.objectContaining({
            where: { status: lighthouse_link_entity_1.LighthouseLinkStatus.PUBLISHED },
        }));
    });
    it('does not return an unpublished link through the public detail endpoint', async () => {
        repository.findOne.mockResolvedValue(null);
        await expect(service.findPublishedById('link-id')).rejects.toBeInstanceOf(common_1.NotFoundException);
        expect(repository.findOne).toHaveBeenCalledWith({
            where: { id: 'link-id', status: lighthouse_link_entity_1.LighthouseLinkStatus.PUBLISHED },
        });
    });
    it('rejects publishing a link without all required translations and a destination', async () => {
        repository.findOne.mockResolvedValue({
            title: { en: 'English title', ar: '', de: '' },
            destinationUrl: null,
            status: lighthouse_link_entity_1.LighthouseLinkStatus.DRAFT,
        });
        await expect(service.publish('link-id')).rejects.toBeInstanceOf(common_1.BadRequestException);
        expect(repository.save).not.toHaveBeenCalled();
    });
    it('publishes a complete link', async () => {
        repository.findOne.mockResolvedValue({
            title: { en: 'English', ar: 'عربي', de: 'Deutsch' },
            description: null,
            destinationUrl: 'https://example.org',
            status: lighthouse_link_entity_1.LighthouseLinkStatus.DRAFT,
        });
        await service.publish('link-id');
        expect(repository.save).toHaveBeenCalledWith(expect.objectContaining({ status: lighthouse_link_entity_1.LighthouseLinkStatus.PUBLISHED }));
    });
});
//# sourceMappingURL=lighthouse.service.spec.js.map