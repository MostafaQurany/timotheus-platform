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
exports.EventCoverageEntity = void 0;
const typeorm_1 = require("typeorm");
const event_entity_1 = require("./event.entity");
const event_status_enum_1 = require("./event-status.enum");
const event_coverage_media_entity_1 = require("./event-coverage-media.entity");
let EventCoverageEntity = class EventCoverageEntity {
};
exports.EventCoverageEntity = EventCoverageEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], EventCoverageEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'event_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], EventCoverageEntity.prototype, "eventId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => event_entity_1.EventEntity, (event) => event.coverages, {
        nullable: true,
        onDelete: 'SET NULL',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'event_id' }),
    __metadata("design:type", event_entity_1.EventEntity)
], EventCoverageEntity.prototype, "event", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', default: () => '\'{"en":"","ar":"","de":""}\'' }),
    __metadata("design:type", Object)
], EventCoverageEntity.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], EventCoverageEntity.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: event_status_enum_1.EventStatus, default: event_status_enum_1.EventStatus.DRAFT }),
    __metadata("design:type", String)
], EventCoverageEntity.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by', type: 'uuid' }),
    __metadata("design:type", String)
], EventCoverageEntity.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => event_coverage_media_entity_1.EventCoverageMediaEntity, (media) => media.coverage),
    __metadata("design:type", Array)
], EventCoverageEntity.prototype, "media", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], EventCoverageEntity.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], EventCoverageEntity.prototype, "updatedAt", void 0);
exports.EventCoverageEntity = EventCoverageEntity = __decorate([
    (0, typeorm_1.Entity)('event_coverages'),
    (0, typeorm_1.Index)('IDX_event_coverages_status', ['status']),
    (0, typeorm_1.Index)('IDX_event_coverages_event_id', ['eventId'])
], EventCoverageEntity);
//# sourceMappingURL=event-coverage.entity.js.map