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
exports.LighthouseLinkEntity = exports.LighthouseLinkStatus = void 0;
const typeorm_1 = require("typeorm");
var LighthouseLinkStatus;
(function (LighthouseLinkStatus) {
    LighthouseLinkStatus["DRAFT"] = "draft";
    LighthouseLinkStatus["PUBLISHED"] = "published";
    LighthouseLinkStatus["ARCHIVED"] = "archived";
})(LighthouseLinkStatus || (exports.LighthouseLinkStatus = LighthouseLinkStatus = {}));
let LighthouseLinkEntity = class LighthouseLinkEntity {
};
exports.LighthouseLinkEntity = LighthouseLinkEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], LighthouseLinkEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', default: () => '\'{"en":"","ar":"","de":""}\'' }),
    __metadata("design:type", Object)
], LighthouseLinkEntity.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], LighthouseLinkEntity.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", String)
], LighthouseLinkEntity.prototype, "icon", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'image_url', type: 'text', nullable: true }),
    __metadata("design:type", String)
], LighthouseLinkEntity.prototype, "imageUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'destination_url', type: 'text', nullable: true }),
    __metadata("design:type", String)
], LighthouseLinkEntity.prototype, "destinationUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sort_order', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], LighthouseLinkEntity.prototype, "sortOrder", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: LighthouseLinkStatus,
        default: LighthouseLinkStatus.DRAFT,
    }),
    __metadata("design:type", String)
], LighthouseLinkEntity.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by', type: 'uuid' }),
    __metadata("design:type", String)
], LighthouseLinkEntity.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], LighthouseLinkEntity.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], LighthouseLinkEntity.prototype, "updatedAt", void 0);
exports.LighthouseLinkEntity = LighthouseLinkEntity = __decorate([
    (0, typeorm_1.Entity)('lighthouse_links'),
    (0, typeorm_1.Index)('IDX_lighthouse_links_status_order', ['status', 'sortOrder'])
], LighthouseLinkEntity);
//# sourceMappingURL=lighthouse-link.entity.js.map