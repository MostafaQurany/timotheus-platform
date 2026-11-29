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
exports.LighthouseImageStorageService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const node_crypto_1 = require("node:crypto");
const promises_1 = require("node:fs/promises");
const node_path_1 = require("node:path");
const IMAGE_EXTENSIONS = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
};
let LighthouseImageStorageService = class LighthouseImageStorageService {
    constructor(configService) {
        this.configService = configService;
    }
    static supportsImageType(mimetype) {
        return Object.prototype.hasOwnProperty.call(IMAGE_EXTENSIONS, mimetype);
    }
    async save(file) {
        const extension = IMAGE_EXTENSIONS[file.mimetype];
        if (!extension || !this.hasValidSignature(file)) {
            throw new common_1.BadRequestException('The uploaded file is not a valid image');
        }
        const uploadRoot = (0, node_path_1.resolve)(this.configService.get('UPLOADS_DIR', 'uploads'));
        const imageDirectory = (0, node_path_1.resolve)(uploadRoot, 'lighthouse');
        const filename = `${(0, node_crypto_1.randomUUID)()}${extension}`;
        await (0, promises_1.mkdir)(imageDirectory, { recursive: true });
        await (0, promises_1.writeFile)((0, node_path_1.resolve)(imageDirectory, filename), file.buffer, {
            flag: 'wx',
        });
        const port = this.configService.get('PORT', 3000);
        const publicApiUrl = this.configService
            .get('PUBLIC_API_URL', `http://localhost:${port}`)
            .replace(/\/+$/, '');
        return {
            imageUrl: `${publicApiUrl}/uploads/lighthouse/${(0, node_path_1.extname)(filename) ? filename : ''}`,
        };
    }
    hasValidSignature(file) {
        const { buffer, mimetype } = file;
        if (mimetype === 'image/jpeg') {
            return (buffer.length >= 3 &&
                buffer[0] === 0xff &&
                buffer[1] === 0xd8 &&
                buffer[2] === 0xff);
        }
        if (mimetype === 'image/png') {
            return (buffer.length >= 8 &&
                buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])));
        }
        if (mimetype === 'image/webp') {
            return (buffer.length >= 12 &&
                buffer.toString('ascii', 0, 4) === 'RIFF' &&
                buffer.toString('ascii', 8, 12) === 'WEBP');
        }
        return false;
    }
};
exports.LighthouseImageStorageService = LighthouseImageStorageService;
exports.LighthouseImageStorageService = LighthouseImageStorageService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], LighthouseImageStorageService);
//# sourceMappingURL=lighthouse-image-storage.service.js.map