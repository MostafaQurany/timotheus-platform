import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminRolesGuard } from '../../common/guards/admin-roles.guard';
import { AuthenticationModule } from '../authentication/authentication.module';
import { AdminLighthouseController } from './controllers/admin-lighthouse.controller';
import { LighthouseController } from './controllers/lighthouse.controller';
import { LighthouseLinkEntity } from './entities/lighthouse-link.entity';
import { LighthouseImageStorageService } from './services/lighthouse-image-storage.service';
import { LighthouseService } from './services/lighthouse.service';

@Module({
  imports: [
    AuthenticationModule,
    TypeOrmModule.forFeature([LighthouseLinkEntity]),
  ],
  controllers: [LighthouseController, AdminLighthouseController],
  providers: [AdminRolesGuard, LighthouseImageStorageService, LighthouseService],
  exports: [LighthouseService],
})
export class LighthouseModule {}
