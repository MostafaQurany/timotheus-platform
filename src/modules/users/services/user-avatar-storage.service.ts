import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { basename, extname, resolve } from 'node:path';

type UserAvatarFile = {
  mimetype: string;
  buffer: Buffer;
};

const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

@Injectable()
export class UserAvatarStorageService {
  constructor(private readonly configService: ConfigService) {}

  static supportsImageType(mimetype: string) {
    return Object.prototype.hasOwnProperty.call(IMAGE_EXTENSIONS, mimetype);
  }

  async save(file: UserAvatarFile) {
    const extension = IMAGE_EXTENSIONS[file.mimetype];
    if (!extension || !this.hasValidSignature(file)) {
      throw new BadRequestException('The uploaded file is not a valid image');
    }

    const filename = `${randomUUID()}${extension}`;
    const directory = this.avatarDirectory;
    await mkdir(directory, { recursive: true });
    await writeFile(resolve(directory, filename), file.buffer, { flag: 'wx' });

    const port = this.configService.get<number>('PORT', 3000);
    const publicApiUrl = this.configService
      .get<string>('PUBLIC_API_URL', `http://localhost:${port}`)
      .replace(/\/+$/, '');

    return { imageUrl: `${publicApiUrl}/uploads/avatars/${filename}` };
  }

  async remove(imageUrl: string | null) {
    if (imageUrl === null) return;

    const imagePath = new URL(imageUrl).pathname;
    const filename = basename(imagePath);
    if (
      !/^[0-9a-f-]{36}\.(?:jpg|png|webp)$/.test(filename) ||
      !imagePath.startsWith('/uploads/avatars/')
    ) {
      throw new BadRequestException('The stored avatar URL is invalid');
    }

    try {
      await unlink(resolve(this.avatarDirectory, filename));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
  }

  private get avatarDirectory() {
    return resolve(
      this.configService.get<string>('UPLOADS_DIR', 'uploads'),
      'avatars',
    );
  }

  private hasValidSignature(file: UserAvatarFile) {
    const { buffer, mimetype } = file;
    if (mimetype === 'image/jpeg') {
      return (
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff
      );
    }
    if (mimetype === 'image/png') {
      return (
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(
          Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        )
      );
    }
    if (mimetype === 'image/webp') {
      return (
        buffer.length >= 12 &&
        buffer.toString('ascii', 0, 4) === 'RIFF' &&
        buffer.toString('ascii', 8, 12) === 'WEBP'
      );
    }
    return false;
  }
}
