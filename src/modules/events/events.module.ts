import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminRolesGuard } from '../../common/guards/admin-roles.guard';
import { AuthenticationModule } from '../authentication/authentication.module';
import { AdminEventCoveragesController } from './controllers/admin-event-coverages.controller';
import { AdminEventsController } from './controllers/admin-events.controller';
import { EventCoveragesController } from './controllers/event-coverages.controller';
import { EventMediaController } from './controllers/event-media.controller';
import { EventsController } from './controllers/events.controller';
import { HomeFeaturedVideoEntity } from '../home/entities/home-featured-video.entity';
import { EventCoverageEntity } from './entities/event-coverage.entity';
import { EventCoverageMediaEntity } from './entities/event-coverage-media.entity';
import { EventEntity } from './entities/event.entity';
import { EventsMediaStorageService } from './services/events-media-storage.service';
import { EventsService } from './services/events.service';

@Module({
  imports: [
    AuthenticationModule,
    TypeOrmModule.forFeature([
      EventEntity,
      EventCoverageEntity,
      EventCoverageMediaEntity,
      HomeFeaturedVideoEntity,
    ]),
  ],
  controllers: [
    EventsController,
    AdminEventsController,
    EventCoveragesController,
    AdminEventCoveragesController,
    EventMediaController,
  ],
  providers: [AdminRolesGuard, EventsMediaStorageService, EventsService],
  exports: [EventsMediaStorageService, EventsService],
})
export class EventsModule {}
