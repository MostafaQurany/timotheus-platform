import { validate } from 'class-validator';
import { CreateEventDto } from './create-event.dto';

describe('CreateEventDto', () => {
  it('accepts uploaded cover URLs on localhost', async () => {
    const dto = Object.assign(new CreateEventDto(), {
      coverImage:
        'http://localhost:3000/api/v1/events-media/00000000-0000-0000-0000-000000000000.webp',
    });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it('still rejects unsupported protocols for cover URLs', async () => {
    const dto = Object.assign(new CreateEventDto(), {
      coverImage: 'file://localhost/events/cover.webp',
    });

    const errors = await validate(dto);

    expect(errors.map(({ property }) => property)).toContain('coverImage');
  });
});
