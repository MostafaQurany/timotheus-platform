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
exports.PrayerMeetingEntity = exports.PrayerGroupEntity = exports.PrayerScheduleEntity = exports.PrayerMeetingStatus = exports.PrayerContentStatus = void 0;
const typeorm_1 = require("typeorm");
var PrayerContentStatus;
(function (PrayerContentStatus) {
    PrayerContentStatus["DRAFT"] = "DRAFT";
    PrayerContentStatus["PUBLISHED"] = "PUBLISHED";
    PrayerContentStatus["HIDDEN"] = "HIDDEN";
})(PrayerContentStatus || (exports.PrayerContentStatus = PrayerContentStatus = {}));
var PrayerMeetingStatus;
(function (PrayerMeetingStatus) {
    PrayerMeetingStatus["DRAFT"] = "DRAFT";
    PrayerMeetingStatus["PUBLISHED"] = "PUBLISHED";
    PrayerMeetingStatus["HIDDEN"] = "HIDDEN";
    PrayerMeetingStatus["COMPLETED"] = "COMPLETED";
    PrayerMeetingStatus["CANCELLED"] = "CANCELLED";
})(PrayerMeetingStatus || (exports.PrayerMeetingStatus = PrayerMeetingStatus = {}));
let PrayerScheduleEntity = class PrayerScheduleEntity {
};
exports.PrayerScheduleEntity = PrayerScheduleEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], PrayerScheduleEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb' }),
    __metadata("design:type", Object)
], PrayerScheduleEntity.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], PrayerScheduleEntity.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'prayer_day', type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], PrayerScheduleEntity.prototype, "prayerDay", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'prayer_time', type: 'time' }),
    __metadata("design:type", String)
], PrayerScheduleEntity.prototype, "prayerTime", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], PrayerScheduleEntity.prototype, "timezone", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], PrayerScheduleEntity.prototype, "location", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'meeting_link', type: 'text', nullable: true }),
    __metadata("design:type", String)
], PrayerScheduleEntity.prototype, "meetingLink", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], PrayerScheduleEntity.prototype, "instructions", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'display_order', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], PrayerScheduleEntity.prototype, "displayOrder", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: PrayerContentStatus, default: PrayerContentStatus.DRAFT }),
    __metadata("design:type", String)
], PrayerScheduleEntity.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by', type: 'uuid' }),
    __metadata("design:type", String)
], PrayerScheduleEntity.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'updated_by', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], PrayerScheduleEntity.prototype, "updatedBy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PrayerScheduleEntity.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PrayerScheduleEntity.prototype, "updatedAt", void 0);
exports.PrayerScheduleEntity = PrayerScheduleEntity = __decorate([
    (0, typeorm_1.Entity)('prayer_schedules'),
    (0, typeorm_1.Index)(['status', 'displayOrder'])
], PrayerScheduleEntity);
let PrayerGroupEntity = class PrayerGroupEntity {
};
exports.PrayerGroupEntity = PrayerGroupEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], PrayerGroupEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb' }),
    __metadata("design:type", Object)
], PrayerGroupEntity.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], PrayerGroupEntity.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'image_url', type: 'text', nullable: true }),
    __metadata("design:type", String)
], PrayerGroupEntity.prototype, "imageUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'joining_link', type: 'text', nullable: true }),
    __metadata("design:type", String)
], PrayerGroupEntity.prototype, "joiningLink", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'joining_instructions', type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], PrayerGroupEntity.prototype, "joiningInstructions", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'additional_information', type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], PrayerGroupEntity.prototype, "additionalInformation", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'display_order', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], PrayerGroupEntity.prototype, "displayOrder", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: PrayerContentStatus, default: PrayerContentStatus.DRAFT }),
    __metadata("design:type", String)
], PrayerGroupEntity.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by', type: 'uuid' }),
    __metadata("design:type", String)
], PrayerGroupEntity.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'updated_by', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], PrayerGroupEntity.prototype, "updatedBy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PrayerGroupEntity.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PrayerGroupEntity.prototype, "updatedAt", void 0);
exports.PrayerGroupEntity = PrayerGroupEntity = __decorate([
    (0, typeorm_1.Entity)('prayer_groups'),
    (0, typeorm_1.Index)(['status', 'displayOrder'])
], PrayerGroupEntity);
let PrayerMeetingEntity = class PrayerMeetingEntity {
};
exports.PrayerMeetingEntity = PrayerMeetingEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], PrayerMeetingEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb' }),
    __metadata("design:type", Object)
], PrayerMeetingEntity.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], PrayerMeetingEntity.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'meeting_date', type: 'date' }),
    __metadata("design:type", String)
], PrayerMeetingEntity.prototype, "meetingDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'start_time', type: 'time' }),
    __metadata("design:type", String)
], PrayerMeetingEntity.prototype, "startTime", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'end_time', type: 'time', nullable: true }),
    __metadata("design:type", String)
], PrayerMeetingEntity.prototype, "endTime", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], PrayerMeetingEntity.prototype, "timezone", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], PrayerMeetingEntity.prototype, "location", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'meeting_link', type: 'text', nullable: true }),
    __metadata("design:type", String)
], PrayerMeetingEntity.prototype, "meetingLink", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], PrayerMeetingEntity.prototype, "instructions", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'display_order', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], PrayerMeetingEntity.prototype, "displayOrder", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: PrayerMeetingStatus, default: PrayerMeetingStatus.DRAFT }),
    __metadata("design:type", String)
], PrayerMeetingEntity.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by', type: 'uuid' }),
    __metadata("design:type", String)
], PrayerMeetingEntity.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'updated_by', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], PrayerMeetingEntity.prototype, "updatedBy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PrayerMeetingEntity.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], PrayerMeetingEntity.prototype, "updatedAt", void 0);
exports.PrayerMeetingEntity = PrayerMeetingEntity = __decorate([
    (0, typeorm_1.Entity)('prayer_meetings'),
    (0, typeorm_1.Index)(['status', 'meetingDate', 'startTime'])
], PrayerMeetingEntity);
//# sourceMappingURL=open-heavens.entity.js.map