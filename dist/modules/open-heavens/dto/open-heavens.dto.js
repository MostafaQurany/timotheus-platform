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
exports.UpdatePrayerMeetingDto = exports.CreatePrayerMeetingDto = exports.UpdatePrayerGroupDto = exports.CreatePrayerGroupDto = exports.UpdatePrayerScheduleDto = exports.CreatePrayerScheduleDto = exports.LocalizedTextDto = void 0;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const open_heavens_entity_1 = require("../entities/open-heavens.entity");
const swagger_1 = require("@nestjs/swagger");
class LocalizedTextDto {
}
exports.LocalizedTextDto = LocalizedTextDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LocalizedTextDto.prototype, "en", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LocalizedTextDto.prototype, "ar", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LocalizedTextDto.prototype, "de", void 0);
class CreatePrayerScheduleDto {
}
exports.CreatePrayerScheduleDto = CreatePrayerScheduleDto;
__decorate([
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => LocalizedTextDto),
    __metadata("design:type", LocalizedTextDto)
], CreatePrayerScheduleDto.prototype, "title", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => LocalizedTextDto),
    __metadata("design:type", LocalizedTextDto)
], CreatePrayerScheduleDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], CreatePrayerScheduleDto.prototype, "prayerDay", void 0);
__decorate([
    (0, class_validator_1.Matches)(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/),
    __metadata("design:type", String)
], CreatePrayerScheduleDto.prototype, "prayerTime", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], CreatePrayerScheduleDto.prototype, "timezone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => LocalizedTextDto),
    __metadata("design:type", LocalizedTextDto)
], CreatePrayerScheduleDto.prototype, "location", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)({ protocols: ['http', 'https'], require_protocol: true, require_tld: false }),
    (0, class_validator_1.MaxLength)(2048),
    __metadata("design:type", String)
], CreatePrayerScheduleDto.prototype, "meetingLink", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => LocalizedTextDto),
    __metadata("design:type", LocalizedTextDto)
], CreatePrayerScheduleDto.prototype, "instructions", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(9999),
    __metadata("design:type", Number)
], CreatePrayerScheduleDto.prototype, "displayOrder", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(open_heavens_entity_1.PrayerContentStatus),
    __metadata("design:type", String)
], CreatePrayerScheduleDto.prototype, "status", void 0);
class UpdatePrayerScheduleDto extends (0, swagger_1.PartialType)(CreatePrayerScheduleDto) {
}
exports.UpdatePrayerScheduleDto = UpdatePrayerScheduleDto;
class CreatePrayerGroupDto {
}
exports.CreatePrayerGroupDto = CreatePrayerGroupDto;
__decorate([
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => LocalizedTextDto),
    __metadata("design:type", LocalizedTextDto)
], CreatePrayerGroupDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => LocalizedTextDto),
    __metadata("design:type", LocalizedTextDto)
], CreatePrayerGroupDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)({ protocols: ['http', 'https'], require_protocol: true, require_tld: false }),
    (0, class_validator_1.MaxLength)(2048),
    __metadata("design:type", String)
], CreatePrayerGroupDto.prototype, "imageUrl", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)({ protocols: ['http', 'https'], require_protocol: true, require_tld: false }),
    (0, class_validator_1.MaxLength)(2048),
    __metadata("design:type", String)
], CreatePrayerGroupDto.prototype, "joiningLink", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => LocalizedTextDto),
    __metadata("design:type", LocalizedTextDto)
], CreatePrayerGroupDto.prototype, "joiningInstructions", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => LocalizedTextDto),
    __metadata("design:type", LocalizedTextDto)
], CreatePrayerGroupDto.prototype, "additionalInformation", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(9999),
    __metadata("design:type", Number)
], CreatePrayerGroupDto.prototype, "displayOrder", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(open_heavens_entity_1.PrayerContentStatus),
    __metadata("design:type", String)
], CreatePrayerGroupDto.prototype, "status", void 0);
class UpdatePrayerGroupDto extends (0, swagger_1.PartialType)(CreatePrayerGroupDto) {
}
exports.UpdatePrayerGroupDto = UpdatePrayerGroupDto;
class CreatePrayerMeetingDto {
}
exports.CreatePrayerMeetingDto = CreatePrayerMeetingDto;
__decorate([
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => LocalizedTextDto),
    __metadata("design:type", LocalizedTextDto)
], CreatePrayerMeetingDto.prototype, "title", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => LocalizedTextDto),
    __metadata("design:type", LocalizedTextDto)
], CreatePrayerMeetingDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.Matches)(/^\d{4}-\d{2}-\d{2}$/),
    __metadata("design:type", String)
], CreatePrayerMeetingDto.prototype, "meetingDate", void 0);
__decorate([
    (0, class_validator_1.Matches)(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/),
    __metadata("design:type", String)
], CreatePrayerMeetingDto.prototype, "startTime", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Matches)(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/),
    __metadata("design:type", String)
], CreatePrayerMeetingDto.prototype, "endTime", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], CreatePrayerMeetingDto.prototype, "timezone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => LocalizedTextDto),
    __metadata("design:type", LocalizedTextDto)
], CreatePrayerMeetingDto.prototype, "location", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)({ protocols: ['http', 'https'], require_protocol: true, require_tld: false }),
    (0, class_validator_1.MaxLength)(2048),
    __metadata("design:type", String)
], CreatePrayerMeetingDto.prototype, "meetingLink", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => LocalizedTextDto),
    __metadata("design:type", LocalizedTextDto)
], CreatePrayerMeetingDto.prototype, "instructions", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(9999),
    __metadata("design:type", Number)
], CreatePrayerMeetingDto.prototype, "displayOrder", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(open_heavens_entity_1.PrayerMeetingStatus),
    __metadata("design:type", String)
], CreatePrayerMeetingDto.prototype, "status", void 0);
class UpdatePrayerMeetingDto extends (0, swagger_1.PartialType)(CreatePrayerMeetingDto) {
}
exports.UpdatePrayerMeetingDto = UpdatePrayerMeetingDto;
//# sourceMappingURL=open-heavens.dto.js.map