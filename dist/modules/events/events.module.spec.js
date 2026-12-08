"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const admin_event_coverages_controller_1 = require("./controllers/admin-event-coverages.controller");
const admin_events_controller_1 = require("./controllers/admin-events.controller");
const event_coverages_controller_1 = require("./controllers/event-coverages.controller");
const event_media_controller_1 = require("./controllers/event-media.controller");
const events_controller_1 = require("./controllers/events.controller");
const events_module_1 = require("./events.module");
describe('EventsModule', () => {
    it('registers public and admin event, coverage, and media APIs', () => {
        const controllers = Reflect.getMetadata('controllers', events_module_1.EventsModule);
        expect(controllers).toEqual(expect.arrayContaining([
            events_controller_1.EventsController,
            admin_events_controller_1.AdminEventsController,
            event_coverages_controller_1.EventCoveragesController,
            admin_event_coverages_controller_1.AdminEventCoveragesController,
            event_media_controller_1.EventMediaController,
        ]));
    });
});
//# sourceMappingURL=events.module.spec.js.map