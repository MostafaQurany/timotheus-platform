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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LighthouseController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const lighthouse_links_query_dto_1 = require("../dto/lighthouse-links-query.dto");
const lighthouse_service_1 = require("../services/lighthouse.service");
let LighthouseController = class LighthouseController {
    constructor(lighthouseService) {
        this.lighthouseService = lighthouseService;
    }
    findPublished(query) {
        return this.lighthouseService.findPublished(query);
    }
    findPublishedById(id) {
        return this.lighthouseService.findPublishedById(id);
    }
};
exports.LighthouseController = LighthouseController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List published LightHouse links' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [lighthouse_links_query_dto_1.LighthouseLinksQueryDto]),
    __metadata("design:returntype", void 0)
], LighthouseController.prototype, "findPublished", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Retrieve a published LightHouse link' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], LighthouseController.prototype, "findPublishedById", null);
exports.LighthouseController = LighthouseController = __decorate([
    (0, swagger_1.ApiTags)('LightHouse'),
    (0, common_1.Controller)('api/v1/lighthouse/links'),
    __metadata("design:paramtypes", [lighthouse_service_1.LighthouseService])
], LighthouseController);
//# sourceMappingURL=lighthouse.controller.js.map