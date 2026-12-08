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
exports.AiMessageEntity = void 0;
const typeorm_1 = require("typeorm");
const ai_assistant_constants_1 = require("../constants/ai-assistant.constants");
const ai_conversation_entity_1 = require("./ai-conversation.entity");
let AiMessageEntity = class AiMessageEntity {
};
exports.AiMessageEntity = AiMessageEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], AiMessageEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'conversation_id', type: 'uuid' }),
    __metadata("design:type", String)
], AiMessageEntity.prototype, "conversationId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => ai_conversation_entity_1.AiConversationEntity, (conversation) => conversation.messages, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'conversation_id' }),
    __metadata("design:type", ai_conversation_entity_1.AiConversationEntity)
], AiMessageEntity.prototype, "conversation", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sender_type', type: 'enum', enum: ai_assistant_constants_1.AiMessageSenderType }),
    __metadata("design:type", String)
], AiMessageEntity.prototype, "senderType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], AiMessageEntity.prototype, "content", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ai_assistant_constants_1.AiMessageStatus }),
    __metadata("design:type", String)
], AiMessageEntity.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", String)
], AiMessageEntity.prototype, "provider", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 150, nullable: true }),
    __metadata("design:type", String)
], AiMessageEntity.prototype, "model", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'input_tokens', type: 'integer', nullable: true }),
    __metadata("design:type", Number)
], AiMessageEntity.prototype, "inputTokens", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'output_tokens', type: 'integer', nullable: true }),
    __metadata("design:type", Number)
], AiMessageEntity.prototype, "outputTokens", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], AiMessageEntity.prototype, "metadata", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'delivery_status', type: 'varchar', length: 32, nullable: true }),
    __metadata("design:type", String)
], AiMessageEntity.prototype, "deliveryStatus", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], AiMessageEntity.prototype, "createdAt", void 0);
exports.AiMessageEntity = AiMessageEntity = __decorate([
    (0, typeorm_1.Entity)('ai_messages'),
    (0, typeorm_1.Index)(['conversationId', 'createdAt'])
], AiMessageEntity);
//# sourceMappingURL=ai-message.entity.js.map