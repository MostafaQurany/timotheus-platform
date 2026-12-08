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
exports.PrayerMeetingStatusDto = exports.PrayerContentStatusDto = void 0;
const class_validator_1 = require("class-validator");
const open_heavens_entity_1 = require("../entities/open-heavens.entity");
class PrayerContentStatusDto {
}
exports.PrayerContentStatusDto = PrayerContentStatusDto;
__decorate([
    (0, class_validator_1.IsEnum)(open_heavens_entity_1.PrayerContentStatus),
    __metadata("design:type", String)
], PrayerContentStatusDto.prototype, "status", void 0);
class PrayerMeetingStatusDto {
}
exports.PrayerMeetingStatusDto = PrayerMeetingStatusDto;
__decorate([
    (0, class_validator_1.IsEnum)(open_heavens_entity_1.PrayerMeetingStatus),
    __metadata("design:type", String)
], PrayerMeetingStatusDto.prototype, "status", void 0);
//# sourceMappingURL=status.dto.js.map