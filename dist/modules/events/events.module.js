"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const admin_roles_guard_1 = require("../../common/guards/admin-roles.guard");
const authentication_module_1 = require("../authentication/authentication.module");
const admin_event_coverages_controller_1 = require("./controllers/admin-event-coverages.controller");
const admin_events_controller_1 = require("./controllers/admin-events.controller");
const event_coverages_controller_1 = require("./controllers/event-coverages.controller");
const event_media_controller_1 = require("./controllers/event-media.controller");
const events_controller_1 = require("./controllers/events.controller");
const event_coverage_entity_1 = require("./entities/event-coverage.entity");
const event_coverage_media_entity_1 = require("./entities/event-coverage-media.entity");
const event_entity_1 = require("./entities/event.entity");
const events_media_storage_service_1 = require("./services/events-media-storage.service");
const events_service_1 = require("./services/events.service");
let EventsModule = class EventsModule {
};
exports.EventsModule = EventsModule;
exports.EventsModule = EventsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            authentication_module_1.AuthenticationModule,
            typeorm_1.TypeOrmModule.forFeature([
                event_entity_1.EventEntity,
                event_coverage_entity_1.EventCoverageEntity,
                event_coverage_media_entity_1.EventCoverageMediaEntity,
            ]),
        ],
        controllers: [
            events_controller_1.EventsController,
            admin_events_controller_1.AdminEventsController,
            event_coverages_controller_1.EventCoveragesController,
            admin_event_coverages_controller_1.AdminEventCoveragesController,
            event_media_controller_1.EventMediaController,
        ],
        providers: [admin_roles_guard_1.AdminRolesGuard, events_media_storage_service_1.EventsMediaStorageService, events_service_1.EventsService],
        exports: [events_service_1.EventsService],
    })
], EventsModule);
//# sourceMappingURL=events.module.js.map