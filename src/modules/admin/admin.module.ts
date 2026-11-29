import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminRolesGuard } from '../../common/guards/admin-roles.guard';
import { AuthenticationModule } from '../authentication/authentication.module';
import { SessionEntity } from '../users/entities/session.entity';
import { UserEntity } from '../users/entities/user.entity';
import { AdminAuthController } from './auth/admin-auth.controller';
import { AdminDashboardController } from './dashboard/admin-dashboard.controller';
import { AdminDashboardService } from './dashboard/admin-dashboard.service';
import { AdminUsersController } from './users/admin-users.controller';
import { AdminUsersService } from './users/admin-users.service';

@Module({
  imports: [
    AuthenticationModule,
    TypeOrmModule.forFeature([UserEntity, SessionEntity]),
  ],
  controllers: [
    AdminAuthController,
    AdminDashboardController,
    AdminUsersController,
  ],
  providers: [AdminRolesGuard, AdminDashboardService, AdminUsersService],
})
export class AdminModule {}
