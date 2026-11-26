import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { HomeService } from '../services/home.service';

@ApiTags('Home Dashboard')
@Controller('api/v1/home')
export class HomeController {
  constructor(private readonly homeService: HomeService) {}

  @Get()
  @ApiOperation({ summary: 'Get all Home Dashboard sections and aggregated content' })
  @ApiQuery({ name: 'lang', required: false, enum: ['en', 'ar', 'de'] })
  @ApiResponse({ status: 200, description: 'Home data retrieved successfully' })
  async getHome(@Query('lang') lang?: string) {
    return this.homeService.getHomeDashboardData(lang || 'en');
  }
}
