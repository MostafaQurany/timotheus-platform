import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminRolesGuard } from '../../common/guards/admin-roles.guard';
import { AuthenticationModule } from '../authentication/authentication.module';
import { EventsModule } from '../events/events.module';
import { AdminHomeController } from './controllers/admin-home.controller';
import { HomeFeaturedVideoEntity } from './entities/home-featured-video.entity';
import { HomeFeaturedVideoService } from './services/home-featured-video.service';
import { ProgramsModule } from '../programs/programs.module';
import { HomeService } from './services/home.service';
import { HomeController } from './controllers/home.controller';
import { LighthouseModule } from '../lighthouse/lighthouse.module';

@Module({
  imports: [AuthenticationModule, EventsModule, ProgramsModule, LighthouseModule, TypeOrmModule.forFeature([HomeFeaturedVideoEntity])],
  controllers: [HomeController, AdminHomeController],
  providers: [AdminRolesGuard, HomeFeaturedVideoService, HomeService],
  exports: [HomeService],
})
export class HomeModule {}
