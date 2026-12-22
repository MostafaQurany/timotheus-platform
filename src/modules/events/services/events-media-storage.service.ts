import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { mkdir, stat, unlink, writeFile } from 'node:fs/promises';
import { isAbsolute, relative, resolve } from 'node:path';
import { EventCoverageMediaType } from '../entities/event-coverage-media.entity';

export type UploadedEventFile = {
  mimetype: string;
  buffer: Buffer;
};

const IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const VIDEO_TYPES: Record<string, string> = {
  'video/mp4': '.mp4',
  'video/quicktime': '.mov',
  'video/webm': '.webm',
};

const ALLOWED_EXTENSIONS = /\.(jpg|png|webp|mp4|mov|webm)$/i;

@Injectable()
export class EventsMediaStorageService {
  constructor(private readonly configService: ConfigService) {}

  static supportsCoverType(mimetype: string) {
    return Object.prototype.hasOwnProperty.call(IMAGE_TYPES, mimetype);
  }

  static supportsCoverageType(mimetype: string) {
    return (
      Object.prototype.hasOwnProperty.call(IMAGE_TYPES, mimetype) ||
      Object.prototype.hasOwnProperty.call(VIDEO_TYPES, mimetype)
    );
  }

  static coverageTypeForMime(mimetype: string) {
    if (Object.prototype.hasOwnProperty.call(IMAGE_TYPES, mimetype)) {
      return EventCoverageMediaType.IMAGE;
    }
    if (Object.prototype.hasOwnProperty.call(VIDEO_TYPES, mimetype)) {
      return EventCoverageMediaType.VIDEO;
    }
    throw new BadRequestException('Only JPEG, PNG, WebP, MP4, MOV, and WebM files are allowed');
  }

  /** Pass a content-derived `stableId` to make repeated saves of the same bytes a no-op. */
  async save(file: UploadedEventFile, mediaType: EventCoverageMediaType | 'cover', stableId?: string) {
    const extension =
      mediaType === 'cover'
        ? IMAGE_TYPES[file.mimetype]
        : mediaType === EventCoverageMediaType.IMAGE
          ? IMAGE_TYPES[file.mimetype]
          : VIDEO_TYPES[file.mimetype];
    if (!extension || !this.hasValidSignature(file)) {
      throw new BadRequestException('The uploaded file content does not match an allowed media type');
    }

    const maxSize =
      mediaType === 'cover'
        ? 8 * 1024 * 1024
        : mediaType === EventCoverageMediaType.IMAGE
          ? 20 * 1024 * 1024
          : 100 * 1024 * 1024;
    if (file.buffer.length > maxSize) {
      throw new BadRequestException(
        `The uploaded file exceeds the ${Math.floor(maxSize / (1024 * 1024))} MB limit`,
      );
    }

    const filename = `${stableId ?? randomUUID()}${extension}`;
    const directory = this.getStorageDirectory();
    await mkdir(directory, { recursive: true });
    // A stable name may already exist; rewriting also repairs a file left by an interrupted import.
    await writeFile(resolve(directory, filename), file.buffer, { flag: stableId ? 'w' : 'wx' });

    return {
      filename,
      mediaUrl: this.urlForFilename(filename),
    };
  }

  async validateUploadedMediaUrl(url: string) {
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url);
    } catch {
      throw new BadRequestException('Media URL must be an absolute URL returned by the event media upload');
    }
    const match = parsedUrl.pathname.match(
      /^\/api\/v1\/events-media\/([0-9a-f-]{36}\.(jpg|png|webp|mp4|mov|webm))$/i,
    );
    if (
      !match ||
      parsedUrl.search ||
      parsedUrl.hash ||
      !['http:', 'https:'].includes(parsedUrl.protocol)
    ) {
      throw new BadRequestException('Media URL must reference an uploaded event media file');
    }
    const filename = match[1];
    const extension = match[2].toLowerCase();
    const mediaType =
      ['jpg', 'png', 'webp'].includes(extension)
        ? EventCoverageMediaType.IMAGE
        : EventCoverageMediaType.VIDEO;
    try {
      await stat(this.getStoredFilePath(filename));
    } catch {
      throw new BadRequestException('The uploaded event media file is no longer available');
    }
    return {
      filename,
      mediaType,
      mediaUrl: this.urlForFilename(filename),
    };
  }

  getStoredFilePath(filename: string) {
    if (!ALLOWED_EXTENSIONS.test(filename) || filename !== filename.split(/[\\/]/).pop()) {
      throw new BadRequestException('Invalid event media filename');
    }
    return resolve(this.getStorageDirectory(), filename);
  }

  async removeByUrl(url: string | null | undefined) {
    if (!url) {
      return;
    }
    let filename: string;
    try {
      filename = new URL(url).pathname.split('/').pop() ?? '';
    } catch {
      return;
    }
    if (!/^[0-9a-f-]{36}\.(jpg|png|webp|mp4|mov|webm)$/i.test(filename)) {
      return;
    }
    try {
      await unlink(this.getStoredFilePath(filename));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw error;
      }
    }
  }

  private getStorageDirectory() {
    const uploadsDirectory = resolve(
      this.configService.get<string>('UPLOADS_DIR', 'uploads'),
    );
    const storageDirectory = resolve(
      this.configService.get<string>(
        'EVENTS_UPLOADS_DIR',
        resolve(uploadsDirectory, '..', 'events-storage'),
      ),
    );
    const relativePath = relative(uploadsDirectory, storageDirectory);
    if (
      relativePath === '' ||
      (!relativePath.startsWith('..') && !isAbsolute(relativePath))
    ) {
      throw new Error('EVENTS_UPLOADS_DIR must be outside the publicly served UPLOADS_DIR');
    }
    return storageDirectory;
  }

  private urlForFilename(filename: string) {
    const port = this.configService.get<number>('PORT', 3000);
    const publicApiUrl = this.configService
      .get<string>('PUBLIC_API_URL', `http://localhost:${port}`)
      .replace(/\/+$/, '');
    return `${publicApiUrl}/api/v1/events-media/${filename}`;
  }

  private hasValidSignature(file: UploadedEventFile) {
    const { buffer, mimetype } = file;
    if (mimetype === 'image/jpeg') {
      return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    }
    if (mimetype === 'image/png') {
      return buffer.length >= 8 && buffer.subarray(0, 8).equals(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      );
    }
    if (mimetype === 'image/webp') {
      return buffer.length >= 12 &&
        buffer.toString('ascii', 0, 4) === 'RIFF' &&
        buffer.toString('ascii', 8, 12) === 'WEBP';
    }
    if (mimetype === 'video/mp4' || mimetype === 'video/quicktime') {
      return buffer.length >= 12 && buffer.toString('ascii', 4, 8) === 'ftyp';
    }
    if (mimetype === 'video/webm') {
      return buffer.length >= 4 && buffer.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
    }
    return false;
  }
}
