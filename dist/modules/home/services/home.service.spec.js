"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const home_service_1 = require("./home.service");
describe('HomeService', () => {
    it('uses the published LightHouse links instead of a hardcoded destination', async () => {
        const lighthouseLinks = [
            {
                id: 'link-id',
                title: { en: 'Church information' },
                destinationUrl: 'https://example.org',
            },
        ];
        const programsService = {
            getFeaturedPrograms: jest.fn().mockResolvedValue([]),
        };
        const lighthouseService = {
            findPublishedForHome: jest.fn().mockResolvedValue(lighthouseLinks),
        };
        const service = new home_service_1.HomeService(programsService, lighthouseService);
        const response = await service.getHomeDashboardData();
        expect(response.data.lighthouse.links).toEqual(lighthouseLinks);
        expect(response.data.lighthouse).not.toHaveProperty('link');
        expect(lighthouseService.findPublishedForHome).toHaveBeenCalledTimes(1);
    });
});
//# sourceMappingURL=home.service.spec.js.map