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
exports.EventCoverageMediaEntity = exports.EventCoverageMediaType = void 0;
const typeorm_1 = require("typeorm");
const event_coverage_entity_1 = require("./event-coverage.entity");
var EventCoverageMediaType;
(function (EventCoverageMediaType) {
    EventCoverageMediaType["IMAGE"] = "image";
    EventCoverageMediaType["VIDEO"] = "video";
})(EventCoverageMediaType || (exports.EventCoverageMediaType = EventCoverageMediaType = {}));
let EventCoverageMediaEntity = class EventCoverageMediaEntity {
};
exports.EventCoverageMediaEntity = EventCoverageMediaEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], EventCoverageMediaEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'coverage_id', type: 'uuid' }),
    __metadata("design:type", String)
], EventCoverageMediaEntity.prototype, "coverageId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => event_coverage_entity_1.EventCoverageEntity, (coverage) => coverage.media, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'coverage_id' }),
    __metadata("design:type", event_coverage_entity_1.EventCoverageEntity)
], EventCoverageMediaEntity.prototype, "coverage", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'media_type', type: 'enum', enum: EventCoverageMediaType }),
    __metadata("design:type", String)
], EventCoverageMediaEntity.prototype, "mediaType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'media_url', type: 'text' }),
    __metadata("design:type", String)
], EventCoverageMediaEntity.prototype, "mediaUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'thumbnail_url', type: 'text', nullable: true }),
    __metadata("design:type", String)
], EventCoverageMediaEntity.prototype, "thumbnailUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sort_order', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], EventCoverageMediaEntity.prototype, "sortOrder", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], EventCoverageMediaEntity.prototype, "createdAt", void 0);
exports.EventCoverageMediaEntity = EventCoverageMediaEntity = __decorate([
    (0, typeorm_1.Entity)('event_coverage_media'),
    (0, typeorm_1.Index)('IDX_event_coverage_media_order', ['coverageId', 'sortOrder'])
], EventCoverageMediaEntity);
//# sourceMappingURL=event-coverage-media.entity.js.map