import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import {
  LighthouseLinkEntity,
  LighthouseLinkStatus,
} from '../entities/lighthouse-link.entity';
import { LighthouseService } from './lighthouse.service';

describe('LighthouseService', () => {
  let service: LighthouseService;
  let repository: {
    findAndCount: jest.Mock;
    findOne: jest.Mock;
    find: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
    remove: jest.Mock;
  };

  beforeEach(() => {
    repository = {
      findAndCount: jest.fn(),
      findOne: jest.fn(),
      find: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      remove: jest.fn(),
    };
    service = new LighthouseService(
      repository as unknown as Repository<LighthouseLinkEntity>,
    );
  });

  it('only queries published links for the public list', async () => {
    repository.findAndCount.mockResolvedValue([[], 0]);

    await service.findPublished({ page: 1, limit: 20 });

    expect(repository.findAndCount).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { status: LighthouseLinkStatus.PUBLISHED },
      }),
    );
  });

  it('does not return an unpublished link through the public detail endpoint', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.findPublishedById('link-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(repository.findOne).toHaveBeenCalledWith({
      where: { id: 'link-id', status: LighthouseLinkStatus.PUBLISHED },
    });
  });

  it('rejects publishing a link without all required translations and a destination', async () => {
    repository.findOne.mockResolvedValue({
      title: { en: 'English title', ar: '', de: '' },
      destinationUrl: null,
      status: LighthouseLinkStatus.DRAFT,
    } as LighthouseLinkEntity);

    await expect(service.publish('link-id')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('publishes a complete link', async () => {
    repository.findOne.mockResolvedValue({
      title: { en: 'English', ar: 'عربي', de: 'Deutsch' },
      description: null,
      destinationUrl: 'https://example.org',
      status: LighthouseLinkStatus.DRAFT,
    } as LighthouseLinkEntity);

    await service.publish('link-id');

    expect(repository.save).toHaveBeenCalledWith(
      expect.objectContaining({ status: LighthouseLinkStatus.PUBLISHED }),
    );
  });
});
