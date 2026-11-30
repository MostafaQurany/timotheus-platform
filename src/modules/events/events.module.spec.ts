import 'reflect-metadata';
import { AdminEventCoveragesController } from './controllers/admin-event-coverages.controller';
import { AdminEventsController } from './controllers/admin-events.controller';
import { EventCoveragesController } from './controllers/event-coverages.controller';
import { EventMediaController } from './controllers/event-media.controller';
import { EventsController } from './controllers/events.controller';
import { EventsModule } from './events.module';

describe('EventsModule', () => {
  it('registers public and admin event, coverage, and media APIs', () => {
    const controllers = Reflect.getMetadata('controllers', EventsModule);
    expect(controllers).toEqual(
      expect.arrayContaining([
        EventsController,
        AdminEventsController,
        EventCoveragesController,
        AdminEventCoveragesController,
        EventMediaController,
      ]),
    );
  });
});
