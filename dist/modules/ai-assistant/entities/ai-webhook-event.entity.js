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
exports.AiWebhookEventEntity = void 0;
const typeorm_1 = require("typeorm");
const ai_assistant_constants_1 = require("../constants/ai-assistant.constants");
let AiWebhookEventEntity = class AiWebhookEventEntity {
};
exports.AiWebhookEventEntity = AiWebhookEventEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], AiWebhookEventEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'external_event_id', type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], AiWebhookEventEntity.prototype, "externalEventId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'event_type', type: 'varchar', length: 80 }),
    __metadata("design:type", String)
], AiWebhookEventEntity.prototype, "eventType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb' }),
    __metadata("design:type", Object)
], AiWebhookEventEntity.prototype, "payload", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ai_assistant_constants_1.AiWebhookEventStatus,
        default: ai_assistant_constants_1.AiWebhookEventStatus.RECEIVED,
    }),
    __metadata("design:type", String)
], AiWebhookEventEntity.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'retry_count', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], AiWebhookEventEntity.prototype, "retryCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'error_code', type: 'varchar', length: 80, nullable: true }),
    __metadata("design:type", String)
], AiWebhookEventEntity.prototype, "errorCode", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'received_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], AiWebhookEventEntity.prototype, "receivedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'processed_at', type: 'timestamp with time zone', nullable: true }),
    __metadata("design:type", Date)
], AiWebhookEventEntity.prototype, "processedAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], AiWebhookEventEntity.prototype, "createdAt", void 0);
exports.AiWebhookEventEntity = AiWebhookEventEntity = __decorate([
    (0, typeorm_1.Entity)('ai_webhook_events'),
    (0, typeorm_1.Index)(['externalEventId'], { unique: true }),
    (0, typeorm_1.Index)(['status', 'receivedAt'])
], AiWebhookEventEntity);
//# sourceMappingURL=ai-webhook-event.entity.js.map