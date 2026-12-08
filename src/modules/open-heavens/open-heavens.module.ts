import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthenticationModule } from '../authentication/authentication.module';
import { AdminRolesGuard } from '../../common/guards/admin-roles.guard';
import { AdminOpenHeavensController } from './controllers/admin-open-heavens.controller';
import { OpenHeavensController } from './controllers/open-heavens.controller';
import {
  PrayerGroupEntity,
  PrayerMeetingEntity,
  PrayerScheduleEntity,
} from './entities/open-heavens.entity';
import { OpenHeavensService } from './services/open-heavens.service';

@Module({
  imports: [
    AuthenticationModule,
    TypeOrmModule.forFeature([
      PrayerScheduleEntity,
      PrayerGroupEntity,
      PrayerMeetingEntity,
    ]),
  ],
  controllers: [OpenHeavensController, AdminOpenHeavensController],
  providers: [OpenHeavensService, AdminRolesGuard],
  exports: [OpenHeavensService],
})
export class OpenHeavensModule {}
