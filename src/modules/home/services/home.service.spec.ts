import { LighthouseService } from '../../lighthouse/services/lighthouse.service';
import { ProgramsService } from '../../programs/services/programs.service';
import { HomeService } from './home.service';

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
    const service = new HomeService(
      programsService as unknown as ProgramsService,
      lighthouseService as unknown as LighthouseService,
    );

    const response = await service.getHomeDashboardData();

    expect(response.data.lighthouse.links).toEqual(lighthouseLinks);
    expect(response.data.lighthouse).not.toHaveProperty('link');
    expect(lighthouseService.findPublishedForHome).toHaveBeenCalledTimes(1);
  });
});
