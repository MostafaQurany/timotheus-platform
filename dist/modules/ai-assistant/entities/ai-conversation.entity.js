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
exports.AiConversationEntity = void 0;
const typeorm_1 = require("typeorm");
const ai_assistant_constants_1 = require("../constants/ai-assistant.constants");
const ai_message_entity_1 = require("./ai-message.entity");
let AiConversationEntity = class AiConversationEntity {
};
exports.AiConversationEntity = AiConversationEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], AiConversationEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], AiConversationEntity.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ai_assistant_constants_1.AiChannel }),
    __metadata("design:type", String)
], AiConversationEntity.prototype, "channel", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'external_identifier', type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], AiConversationEntity.prototype, "externalIdentifier", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200, nullable: true }),
    __metadata("design:type", String)
], AiConversationEntity.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 2, default: 'en' }),
    __metadata("design:type", String)
], AiConversationEntity.prototype, "language", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ai_assistant_constants_1.AiConversationStatus,
        default: ai_assistant_constants_1.AiConversationStatus.ACTIVE,
    }),
    __metadata("design:type", String)
], AiConversationEntity.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_message_at', type: 'timestamp with time zone', nullable: true }),
    __metadata("design:type", Date)
], AiConversationEntity.prototype, "lastMessageAt", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => ai_message_entity_1.AiMessageEntity, (message) => message.conversation),
    __metadata("design:type", Array)
], AiConversationEntity.prototype, "messages", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], AiConversationEntity.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], AiConversationEntity.prototype, "updatedAt", void 0);
exports.AiConversationEntity = AiConversationEntity = __decorate([
    (0, typeorm_1.Entity)('ai_conversations'),
    (0, typeorm_1.Index)(['userId', 'channel', 'updatedAt']),
    (0, typeorm_1.Index)(['channel', 'externalIdentifier'])
], AiConversationEntity);
//# sourceMappingURL=ai-conversation.entity.js.map