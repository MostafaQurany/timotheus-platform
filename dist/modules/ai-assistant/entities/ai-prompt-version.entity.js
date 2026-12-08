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
exports.AiPromptVersionEntity = void 0;
const typeorm_1 = require("typeorm");
const ai_assistant_constants_1 = require("../constants/ai-assistant.constants");
let AiPromptVersionEntity = class AiPromptVersionEntity {
};
exports.AiPromptVersionEntity = AiPromptVersionEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], AiPromptVersionEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'prompt_name', type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], AiPromptVersionEntity.prototype, "promptName", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], AiPromptVersionEntity.prototype, "content", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer' }),
    __metadata("design:type", Number)
], AiPromptVersionEntity.prototype, "version", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 2, default: 'en' }),
    __metadata("design:type", String)
], AiPromptVersionEntity.prototype, "language", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ai_assistant_constants_1.AiPromptStatus, default: ai_assistant_constants_1.AiPromptStatus.DRAFT }),
    __metadata("design:type", String)
], AiPromptVersionEntity.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by', type: 'uuid' }),
    __metadata("design:type", String)
], AiPromptVersionEntity.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'published_by', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], AiPromptVersionEntity.prototype, "publishedBy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], AiPromptVersionEntity.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'published_at', type: 'timestamp with time zone', nullable: true }),
    __metadata("design:type", Date)
], AiPromptVersionEntity.prototype, "publishedAt", void 0);
exports.AiPromptVersionEntity = AiPromptVersionEntity = __decorate([
    (0, typeorm_1.Entity)('ai_prompt_versions'),
    (0, typeorm_1.Index)(['promptName', 'language', 'version'], { unique: true }),
    (0, typeorm_1.Index)(['promptName', 'language', 'status'])
], AiPromptVersionEntity);
//# sourceMappingURL=ai-prompt-version.entity.js.map