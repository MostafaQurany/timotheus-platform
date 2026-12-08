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
exports.AiUsageLogEntity = void 0;
const typeorm_1 = require("typeorm");
const ai_assistant_constants_1 = require("../constants/ai-assistant.constants");
let AiUsageLogEntity = class AiUsageLogEntity {
};
exports.AiUsageLogEntity = AiUsageLogEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], AiUsageLogEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], AiUsageLogEntity.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'conversation_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], AiUsageLogEntity.prototype, "conversationId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ai_assistant_constants_1.AiChannel }),
    __metadata("design:type", String)
], AiUsageLogEntity.prototype, "channel", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", String)
], AiUsageLogEntity.prototype, "provider", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 150, nullable: true }),
    __metadata("design:type", String)
], AiUsageLogEntity.prototype, "model", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'input_tokens', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], AiUsageLogEntity.prototype, "inputTokens", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'output_tokens', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], AiUsageLogEntity.prototype, "outputTokens", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'total_tokens', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], AiUsageLogEntity.prototype, "totalTokens", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'processing_duration_ms', type: 'integer', nullable: true }),
    __metadata("design:type", Number)
], AiUsageLogEntity.prototype, "processingDurationMs", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'request_status', type: 'varchar', length: 32 }),
    __metadata("design:type", String)
], AiUsageLogEntity.prototype, "requestStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'error_code', type: 'varchar', length: 80, nullable: true }),
    __metadata("design:type", String)
], AiUsageLogEntity.prototype, "errorCode", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], AiUsageLogEntity.prototype, "createdAt", void 0);
exports.AiUsageLogEntity = AiUsageLogEntity = __decorate([
    (0, typeorm_1.Entity)('ai_usage_logs'),
    (0, typeorm_1.Index)(['createdAt', 'channel']),
    (0, typeorm_1.Index)(['userId', 'channel', 'createdAt'])
], AiUsageLogEntity);
//# sourceMappingURL=ai-usage-log.entity.js.map