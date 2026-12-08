import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { access, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { UserAvatarStorageService } from './user-avatar-storage.service';

describe('UserAvatarStorageService', () => {
  let uploadsDirectory: string;
  let service: UserAvatarStorageService;

  beforeEach(async () => {
    uploadsDirectory = await mkdtemp(join(tmpdir(), 'user-avatars-'));
    const configService = {
      get: (key: string, defaultValue?: unknown) => {
        if (key === 'UPLOADS_DIR') return uploadsDirectory;
        if (key === 'PUBLIC_API_URL') return 'https://api.example.com';
        return defaultValue;
      },
    };
    service = new UserAvatarStorageService(
      configService as unknown as ConfigService,
    );
  });

  afterEach(async () => {
    await rm(uploadsDirectory, { recursive: true, force: true });
  });

  it('stores a validated image in the public avatar directory and removes it safely', async () => {
    const file = {
      mimetype: 'image/jpeg',
      buffer: Buffer.from([0xff, 0xd8, 0xff]),
    };

    const { imageUrl } = await service.save(file);
    const filename = basename(new URL(imageUrl).pathname);
    const storedPath = resolve(uploadsDirectory, 'avatars', filename);

    expect(imageUrl).toMatch(
      /^https:\/\/api\.example\.com\/uploads\/avatars\/[0-9a-f-]+\.jpg$/,
    );
    expect(await readFile(storedPath)).toEqual(file.buffer);

    await service.remove(imageUrl);
    await expect(access(storedPath)).rejects.toMatchObject({ code: 'ENOENT' });
  });

  it('rejects an image whose bytes do not match its declared type', async () => {
    await expect(
      service.save({
        mimetype: 'image/png',
        buffer: Buffer.from([0xff, 0xd8, 0xff]),
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects stored URLs outside the avatar directory', async () => {
    await expect(
      service.remove(
        'https://api.example.com/uploads/avatars/../events/private.jpg',
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
