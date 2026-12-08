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
exports.AiWhatsappContactEntity = void 0;
const typeorm_1 = require("typeorm");
let AiWhatsappContactEntity = class AiWhatsappContactEntity {
};
exports.AiWhatsappContactEntity = AiWhatsappContactEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], AiWhatsappContactEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'contact_identifier', type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], AiWhatsappContactEntity.prototype, "contactIdentifier", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'phone_number', type: 'varchar', length: 32 }),
    __metadata("design:type", String)
], AiWhatsappContactEntity.prototype, "phoneNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'linked_user_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], AiWhatsappContactEntity.prototype, "linkedUserId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'verified_at', type: 'timestamp with time zone', nullable: true }),
    __metadata("design:type", Date)
], AiWhatsappContactEntity.prototype, "verifiedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'first_contact_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], AiWhatsappContactEntity.prototype, "firstContactAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_contact_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], AiWhatsappContactEntity.prototype, "lastContactAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], AiWhatsappContactEntity.prototype, "createdAt", void 0);
exports.AiWhatsappContactEntity = AiWhatsappContactEntity = __decorate([
    (0, typeorm_1.Entity)('ai_whatsapp_contacts'),
    (0, typeorm_1.Index)(['contactIdentifier'], { unique: true })
], AiWhatsappContactEntity);
//# sourceMappingURL=ai-whatsapp-contact.entity.js.map