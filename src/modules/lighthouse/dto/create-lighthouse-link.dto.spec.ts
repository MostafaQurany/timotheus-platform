import { validate } from 'class-validator';
import { CreateLighthouseLinkDto } from './create-lighthouse-link.dto';

describe('CreateLighthouseLinkDto', () => {
  it('accepts an image uploaded to a local server', async () => {
    const dto = Object.assign(new CreateLighthouseLinkDto(), {
      imageUrl: 'http://localhost:3000/uploads/lighthouse/photo.png',
      destinationUrl: 'https://example.org',
    });
    expect(await validate(dto)).toHaveLength(0);
  });

  it('still refuses a value that is not a web address', async () => {
    const dto = Object.assign(new CreateLighthouseLinkDto(), { destinationUrl: 'javascript:alert(1)' });
    expect(await validate(dto)).toHaveLength(1);
  });
});
