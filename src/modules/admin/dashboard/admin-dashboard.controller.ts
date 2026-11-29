import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AdminRolesGuard } from '../../../common/guards/admin-roles.guard';
import { AdminDashboardService } from './admin-dashboard.service';
import { RegistrationRangeDto } from './dto/registration-range.dto';

@ApiTags('Admin Dashboard')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), AdminRolesGuard)
@Controller('api/v1/admin/dashboard')
export class AdminDashboardController {
  constructor(private readonly dashboardService: AdminDashboardService) {}

  @Get('overview')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve real user summary metrics' })
  async getOverview() {
    return {
      success: true,
      data: await this.dashboardService.getOverview(),
    };
  }

  @Get('registrations')
  @ApiOperation({ summary: 'Retrieve daily registration counts by date range' })
  async getRegistrations(@Query() query: RegistrationRangeDto) {
    return {
      success: true,
      data: await this.dashboardService.getRegistrations(Number(query.range)),
    };
  }

  @Get('recent-users')
  @ApiOperation({ summary: 'Retrieve the latest registered users' })
  async getRecentUsers() {
    return {
      success: true,
      data: await this.dashboardService.getRecentUsers(),
    };
  }
}
