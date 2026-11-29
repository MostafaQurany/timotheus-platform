import { Module } from '@nestjs/common';
import { ProgramsModule } from '../programs/programs.module';
import { HomeService } from './services/home.service';
import { HomeController } from './controllers/home.controller';
import { LighthouseModule } from '../lighthouse/lighthouse.module';

@Module({
  imports: [ProgramsModule, LighthouseModule],
  controllers: [HomeController],
  providers: [HomeService],
  exports: [HomeService],
})
export class HomeModule {}
