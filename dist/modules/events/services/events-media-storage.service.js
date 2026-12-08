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
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventsMediaStorageService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const node_crypto_1 = require("node:crypto");
const promises_1 = require("node:fs/promises");
const node_path_1 = require("node:path");
const event_coverage_media_entity_1 = require("../entities/event-coverage-media.entity");
const IMAGE_TYPES = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
};
const VIDEO_TYPES = {
    'video/mp4': '.mp4',
    'video/quicktime': '.mov',
    'video/webm': '.webm',
};
const ALLOWED_EXTENSIONS = /\.(jpg|png|webp|mp4|mov|webm)$/i;
let EventsMediaStorageService = class EventsMediaStorageService {
    constructor(configService) {
        this.configService = configService;
    }
    static supportsCoverType(mimetype) {
        return Object.prototype.hasOwnProperty.call(IMAGE_TYPES, mimetype);
    }
    static supportsCoverageType(mimetype) {
        return (Object.prototype.hasOwnProperty.call(IMAGE_TYPES, mimetype) ||
            Object.prototype.hasOwnProperty.call(VIDEO_TYPES, mimetype));
    }
    static coverageTypeForMime(mimetype) {
        if (Object.prototype.hasOwnProperty.call(IMAGE_TYPES, mimetype)) {
            return event_coverage_media_entity_1.EventCoverageMediaType.IMAGE;
        }
        if (Object.prototype.hasOwnProperty.call(VIDEO_TYPES, mimetype)) {
            return event_coverage_media_entity_1.EventCoverageMediaType.VIDEO;
        }
        throw new common_1.BadRequestException('Only JPEG, PNG, WebP, MP4, MOV, and WebM files are allowed');
    }
    async save(file, mediaType) {
        const extension = mediaType === 'cover'
            ? IMAGE_TYPES[file.mimetype]
            : mediaType === event_coverage_media_entity_1.EventCoverageMediaType.IMAGE
                ? IMAGE_TYPES[file.mimetype]
                : VIDEO_TYPES[file.mimetype];
        if (!extension || !this.hasValidSignature(file)) {
            throw new common_1.BadRequestException('The uploaded file content does not match an allowed media type');
        }
        const maxSize = mediaType === 'cover'
            ? 8 * 1024 * 1024
            : mediaType === event_coverage_media_entity_1.EventCoverageMediaType.IMAGE
                ? 20 * 1024 * 1024
                : 100 * 1024 * 1024;
        if (file.buffer.length > maxSize) {
            throw new common_1.BadRequestException(`The uploaded file exceeds the ${Math.floor(maxSize / (1024 * 1024))} MB limit`);
        }
        const filename = `${(0, node_crypto_1.randomUUID)()}${extension}`;
        const directory = this.getStorageDirectory();
        await (0, promises_1.mkdir)(directory, { recursive: true });
        await (0, promises_1.writeFile)((0, node_path_1.resolve)(directory, filename), file.buffer, { flag: 'wx' });
        return {
            filename,
            mediaUrl: this.urlForFilename(filename),
        };
    }
    async validateUploadedMediaUrl(url) {
        let parsedUrl;
        try {
            parsedUrl = new URL(url);
        }
        catch {
            throw new common_1.BadRequestException('Media URL must be an absolute URL returned by the event media upload');
        }
        const match = parsedUrl.pathname.match(/^\/api\/v1\/events-media\/([0-9a-f-]{36}\.(jpg|png|webp|mp4|mov|webm))$/i);
        if (!match ||
            parsedUrl.search ||
            parsedUrl.hash ||
            !['http:', 'https:'].includes(parsedUrl.protocol)) {
            throw new common_1.BadRequestException('Media URL must reference an uploaded event media file');
        }
        const filename = match[1];
        const extension = match[2].toLowerCase();
        const mediaType = ['jpg', 'png', 'webp'].includes(extension)
            ? event_coverage_media_entity_1.EventCoverageMediaType.IMAGE
            : event_coverage_media_entity_1.EventCoverageMediaType.VIDEO;
        try {
            await (0, promises_1.stat)(this.getStoredFilePath(filename));
        }
        catch {
            throw new common_1.BadRequestException('The uploaded event media file is no longer available');
        }
        return {
            filename,
            mediaType,
            mediaUrl: this.urlForFilename(filename),
        };
    }
    getStoredFilePath(filename) {
        if (!ALLOWED_EXTENSIONS.test(filename) || filename !== filename.split(/[\\/]/).pop()) {
            throw new common_1.BadRequestException('Invalid event media filename');
        }
        return (0, node_path_1.resolve)(this.getStorageDirectory(), filename);
    }
    async removeByUrl(url) {
        if (!url) {
            return;
        }
        let filename;
        try {
            filename = new URL(url).pathname.split('/').pop() ?? '';
        }
        catch {
            return;
        }
        if (!/^[0-9a-f-]{36}\.(jpg|png|webp|mp4|mov|webm)$/i.test(filename)) {
            return;
        }
        try {
            await (0, promises_1.unlink)(this.getStoredFilePath(filename));
        }
        catch (error) {
            if (error.code !== 'ENOENT') {
                throw error;
            }
        }
    }
    getStorageDirectory() {
        const uploadsDirectory = (0, node_path_1.resolve)(this.configService.get('UPLOADS_DIR', 'uploads'));
        const storageDirectory = (0, node_path_1.resolve)(this.configService.get('EVENTS_UPLOADS_DIR', (0, node_path_1.resolve)(uploadsDirectory, '..', 'events-storage')));
        const relativePath = (0, node_path_1.relative)(uploadsDirectory, storageDirectory);
        if (relativePath === '' ||
            (!relativePath.startsWith('..') && !(0, node_path_1.isAbsolute)(relativePath))) {
            throw new Error('EVENTS_UPLOADS_DIR must be outside the publicly served UPLOADS_DIR');
        }
        return storageDirectory;
    }
    urlForFilename(filename) {
        const port = this.configService.get('PORT', 3000);
        const publicApiUrl = this.configService
            .get('PUBLIC_API_URL', `http://localhost:${port}`)
            .replace(/\/+$/, '');
        return `${publicApiUrl}/api/v1/events-media/${filename}`;
    }
    hasValidSignature(file) {
        const { buffer, mimetype } = file;
        if (mimetype === 'image/jpeg') {
            return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
        }
        if (mimetype === 'image/png') {
            return buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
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
};
exports.EventsMediaStorageService = EventsMediaStorageService;
exports.EventsMediaStorageService = EventsMediaStorageService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], EventsMediaStorageService);
//# sourceMappingURL=events-media-storage.service.js.map