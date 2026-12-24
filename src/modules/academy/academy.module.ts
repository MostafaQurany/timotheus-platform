import { EventsMediaStorageService } from '../events/services/events-media-storage.service';
import { Module } from '@nestjs/common';
import { ProgramsModule } from '../programs/programs.module';
import { AcademyLearningController, AdminAcademyLearningController } from './academy-learning.controller';
import { AuthenticationModule } from '../authentication/authentication.module';
import { AdminRolesGuard } from '../../common/guards/admin-roles.guard';
import { AdminWebsiteEventsController } from './website/website-events.controller';
import { AcademyWebsiteController, AdminAcademyWebsiteController } from './website/academy-website.controller';

@Module({
  imports: [AuthenticationModule, ProgramsModule],
  controllers: [AcademyWebsiteController, AdminAcademyWebsiteController, AdminWebsiteEventsController, AcademyLearningController, AdminAcademyLearningController],
  providers: [AdminRolesGuard, EventsMediaStorageService],
})
export class AcademyModule {}
