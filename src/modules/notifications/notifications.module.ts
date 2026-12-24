import { Module } from '@nestjs/common';
import { AdminRolesGuard } from '../../common/guards/admin-roles.guard';
import { AuthenticationModule } from '../authentication/authentication.module';
import { AdminNotificationsController, NotificationsController } from './notifications.controller';

@Module({
  imports: [AuthenticationModule],
  controllers: [NotificationsController, AdminNotificationsController],
  providers: [AdminRolesGuard],
})
export class NotificationsModule {}
