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
exports.EventEntity = exports.EventStatus = void 0;
const typeorm_1 = require("typeorm");
const event_coverage_entity_1 = require("./event-coverage.entity");
const event_status_enum_1 = require("./event-status.enum");
var event_status_enum_2 = require("./event-status.enum");
Object.defineProperty(exports, "EventStatus", { enumerable: true, get: function () { return event_status_enum_2.EventStatus; } });
let EventEntity = class EventEntity {
};
exports.EventEntity = EventEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], EventEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', default: () => '\'{"en":"","ar":"","de":""}\'' }),
    __metadata("design:type", Object)
], EventEntity.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], EventEntity.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'short_description', type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], EventEntity.prototype, "shortDescription", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'cover_image', type: 'text', nullable: true }),
    __metadata("design:type", String)
], EventEntity.prototype, "coverImage", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", String)
], EventEntity.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'start_at', type: 'timestamp with time zone', nullable: true }),
    __metadata("design:type", Date)
], EventEntity.prototype, "startAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'end_at', type: 'timestamp with time zone', nullable: true }),
    __metadata("design:type", Date)
], EventEntity.prototype, "endAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], EventEntity.prototype, "location", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'registration_url', type: 'text', nullable: true }),
    __metadata("design:type", String)
], EventEntity.prototype, "registrationUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'additional_info', type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], EventEntity.prototype, "additionalInfo", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: event_status_enum_1.EventStatus, default: event_status_enum_1.EventStatus.DRAFT }),
    __metadata("design:type", String)
], EventEntity.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by', type: 'uuid' }),
    __metadata("design:type", String)
], EventEntity.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => event_coverage_entity_1.EventCoverageEntity, (coverage) => coverage.event),
    __metadata("design:type", Array)
], EventEntity.prototype, "coverages", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], EventEntity.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], EventEntity.prototype, "updatedAt", void 0);
exports.EventEntity = EventEntity = __decorate([
    (0, typeorm_1.Entity)('events'),
    (0, typeorm_1.Index)('IDX_events_status', ['status']),
    (0, typeorm_1.Index)('IDX_events_start_at', ['startAt'])
], EventEntity);
//# sourceMappingURL=event.entity.js.map