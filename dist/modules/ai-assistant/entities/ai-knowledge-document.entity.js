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
exports.AiKnowledgeDocumentEntity = void 0;
const typeorm_1 = require("typeorm");
const ai_assistant_constants_1 = require("../constants/ai-assistant.constants");
let AiKnowledgeDocumentEntity = class AiKnowledgeDocumentEntity {
};
exports.AiKnowledgeDocumentEntity = AiKnowledgeDocumentEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], AiKnowledgeDocumentEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200 }),
    __metadata("design:type", String)
], AiKnowledgeDocumentEntity.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], AiKnowledgeDocumentEntity.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, default: 'general' }),
    __metadata("design:type", String)
], AiKnowledgeDocumentEntity.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 2 }),
    __metadata("design:type", String)
], AiKnowledgeDocumentEntity.prototype, "language", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'original_file_name', type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], AiKnowledgeDocumentEntity.prototype, "originalFileName", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'stored_file_name',
        type: 'varchar',
        length: 80,
        select: false,
    }),
    __metadata("design:type", String)
], AiKnowledgeDocumentEntity.prototype, "storedFileName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'file_type', type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], AiKnowledgeDocumentEntity.prototype, "fileType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'file_size', type: 'integer' }),
    __metadata("design:type", Number)
], AiKnowledgeDocumentEntity.prototype, "fileSize", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'extracted_text', type: 'text', nullable: true, select: false }),
    __metadata("design:type", String)
], AiKnowledgeDocumentEntity.prototype, "extractedText", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'processing_status',
        type: 'enum',
        enum: ai_assistant_constants_1.AiKnowledgeProcessingStatus,
        default: ai_assistant_constants_1.AiKnowledgeProcessingStatus.UPLOADED,
    }),
    __metadata("design:type", String)
], AiKnowledgeDocumentEntity.prototype, "processingStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'uploaded_by', type: 'uuid' }),
    __metadata("design:type", String)
], AiKnowledgeDocumentEntity.prototype, "uploadedBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'reviewed_by', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], AiKnowledgeDocumentEntity.prototype, "reviewedBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'failure_code', type: 'varchar', length: 80, nullable: true }),
    __metadata("design:type", String)
], AiKnowledgeDocumentEntity.prototype, "failureCode", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], AiKnowledgeDocumentEntity.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], AiKnowledgeDocumentEntity.prototype, "updatedAt", void 0);
exports.AiKnowledgeDocumentEntity = AiKnowledgeDocumentEntity = __decorate([
    (0, typeorm_1.Entity)('ai_knowledge_documents'),
    (0, typeorm_1.Index)(['processingStatus', 'createdAt'])
], AiKnowledgeDocumentEntity);
//# sourceMappingURL=ai-knowledge-document.entity.js.map