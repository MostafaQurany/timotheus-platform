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
exports.AiConfigurationEntity = void 0;
const typeorm_1 = require("typeorm");
let AiConfigurationEntity = class AiConfigurationEntity {
};
exports.AiConfigurationEntity = AiConfigurationEntity;
__decorate([
    (0, typeorm_1.PrimaryColumn)({ type: 'varchar', length: 32, default: 'default' }),
    __metadata("design:type", String)
], AiConfigurationEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'ai_enabled', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], AiConfigurationEntity.prototype, "aiEnabled", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'generation_provider', type: 'varchar', length: 80, nullable: true }),
    __metadata("design:type", String)
], AiConfigurationEntity.prototype, "generationProvider", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'generation_model', type: 'varchar', length: 120, nullable: true }),
    __metadata("design:type", String)
], AiConfigurationEntity.prototype, "generationModel", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'embedding_provider', type: 'varchar', length: 80, nullable: true }),
    __metadata("design:type", String)
], AiConfigurationEntity.prototype, "embeddingProvider", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'embedding_model', type: 'varchar', length: 120, nullable: true }),
    __metadata("design:type", String)
], AiConfigurationEntity.prototype, "embeddingModel", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'default_language', type: 'varchar', length: 2, default: 'en' }),
    __metadata("design:type", String)
], AiConfigurationEntity.prototype, "defaultLanguage", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'max_output_tokens', type: 'integer', default: 1000 }),
    __metadata("design:type", Number)
], AiConfigurationEntity.prototype, "maxOutputTokens", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'rag_top_k', type: 'integer', default: 5 }),
    __metadata("design:type", Number)
], AiConfigurationEntity.prototype, "ragTopK", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'similarity_threshold', type: 'double precision', default: 0.7 }),
    __metadata("design:type", Number)
], AiConfigurationEntity.prototype, "similarityThreshold", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'max_message_length', type: 'integer', default: 4000 }),
    __metadata("design:type", Number)
], AiConfigurationEntity.prototype, "maxMessageLength", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'max_requests_per_user', type: 'integer', default: 20 }),
    __metadata("design:type", Number)
], AiConfigurationEntity.prototype, "maxRequestsPerUser", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'whatsapp_enabled', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], AiConfigurationEntity.prototype, "whatsappEnabled", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'academy_whatsapp_number', type: 'varchar', length: 32, nullable: true }),
    __metadata("design:type", String)
], AiConfigurationEntity.prototype, "academyWhatsappNumber", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], AiConfigurationEntity.prototype, "updatedAt", void 0);
exports.AiConfigurationEntity = AiConfigurationEntity = __decorate([
    (0, typeorm_1.Entity)('ai_configurations')
], AiConfigurationEntity);
//# sourceMappingURL=ai-configuration.entity.js.map