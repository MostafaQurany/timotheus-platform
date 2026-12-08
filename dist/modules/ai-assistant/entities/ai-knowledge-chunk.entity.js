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
exports.AiKnowledgeChunkEntity = void 0;
const typeorm_1 = require("typeorm");
const ai_knowledge_document_entity_1 = require("./ai-knowledge-document.entity");
let AiKnowledgeChunkEntity = class AiKnowledgeChunkEntity {
};
exports.AiKnowledgeChunkEntity = AiKnowledgeChunkEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], AiKnowledgeChunkEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'document_id', type: 'uuid' }),
    __metadata("design:type", String)
], AiKnowledgeChunkEntity.prototype, "documentId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => ai_knowledge_document_entity_1.AiKnowledgeDocumentEntity, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'document_id' }),
    __metadata("design:type", ai_knowledge_document_entity_1.AiKnowledgeDocumentEntity)
], AiKnowledgeChunkEntity.prototype, "document", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'chunk_content', type: 'text' }),
    __metadata("design:type", String)
], AiKnowledgeChunkEntity.prototype, "chunkContent", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'chunk_index', type: 'integer' }),
    __metadata("design:type", Number)
], AiKnowledgeChunkEntity.prototype, "chunkIndex", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 2 }),
    __metadata("design:type", String)
], AiKnowledgeChunkEntity.prototype, "language", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], AiKnowledgeChunkEntity.prototype, "metadata", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Array)
], AiKnowledgeChunkEntity.prototype, "embedding", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], AiKnowledgeChunkEntity.prototype, "createdAt", void 0);
exports.AiKnowledgeChunkEntity = AiKnowledgeChunkEntity = __decorate([
    (0, typeorm_1.Entity)('ai_knowledge_chunks'),
    (0, typeorm_1.Index)(['documentId', 'chunkIndex'], { unique: true })
], AiKnowledgeChunkEntity);
//# sourceMappingURL=ai-knowledge-chunk.entity.js.map