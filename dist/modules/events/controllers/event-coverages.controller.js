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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventCoveragesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const coverage_query_dto_1 = require("../dto/coverage-query.dto");
const events_service_1 = require("../services/events.service");
let EventCoveragesController = class EventCoveragesController {
    constructor(eventsService) {
        this.eventsService = eventsService;
    }
    findPublished(query) {
        return this.eventsService.findPublicCoverages(query);
    }
    findOne(id) {
        return this.eventsService.findPublicCoverage(id);
    }
};
exports.EventCoveragesController = EventCoveragesController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List published event coverages' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'eventId', required: false, type: String }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [coverage_query_dto_1.CoverageQueryDto]),
    __metadata("design:returntype", void 0)
], EventCoveragesController.prototype, "findPublished", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Retrieve a published event coverage' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], EventCoveragesController.prototype, "findOne", null);
exports.EventCoveragesController = EventCoveragesController = __decorate([
    (0, swagger_1.ApiTags)('Event Coverages'),
    (0, common_1.Controller)('api/v1/event-coverages'),
    __metadata("design:paramtypes", [events_service_1.EventsService])
], EventCoveragesController);
//# sourceMappingURL=event-coverages.controller.js.map