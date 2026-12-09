import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminRolesGuard } from '../../common/guards/admin-roles.guard';
import { AuthenticationModule } from '../authentication/authentication.module';
import { AdminBibleController } from './controllers/admin-bible.controller';
import { BibleController } from './controllers/bible.controller';
import { BibleSyncLogEntity } from './entities/bible-sync-log.entity';
import { BibleTranslationEntity } from './entities/bible-translation.entity';
import { FreeUseBibleProvider } from './providers/free-use-bible.provider';
import { BibleService } from './services/bible.service';

@Module({
  imports: [
    AuthenticationModule,
    TypeOrmModule.forFeature([BibleTranslationEntity, BibleSyncLogEntity]),
  ],
  controllers: [BibleController, AdminBibleController],
  providers: [AdminRolesGuard, FreeUseBibleProvider, BibleService],
  exports: [BibleService],
})
export class BibleModule {}
