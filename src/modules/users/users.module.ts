import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthenticationModule } from '../authentication/authentication.module';
import { UserPreferencesEntity } from './entities/user-preferences.entity';
import { SessionEntity } from './entities/session.entity';
import { UserEntity } from './entities/user.entity';
import { UsersController } from './controllers/users.controller';
import { UserAvatarStorageService } from './services/user-avatar-storage.service';
import { UsersService } from './services/users.service';

@Module({
  imports: [
    AuthenticationModule,
    TypeOrmModule.forFeature([UserEntity, UserPreferencesEntity, SessionEntity]),
  ],
  controllers: [UsersController],
  providers: [UsersService, UserAvatarStorageService],
})
export class UsersModule {}
