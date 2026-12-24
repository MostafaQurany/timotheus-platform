import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { HomeFeaturedVideoService } from '../services/home-featured-video.service';
import { HomeService } from '../services/home.service';

@ApiTags('Home Dashboard')
@Controller('api/v1/home')
export class HomeController {
  constructor(
    private readonly homeService: HomeService,
    private readonly featuredVideoService: HomeFeaturedVideoService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all Home Dashboard sections and aggregated content' })
  @ApiQuery({ name: 'lang', required: false, enum: ['en', 'ar', 'de'] })
  @ApiResponse({ status: 200, description: 'Home data retrieved successfully' })
  async getHome(@Query('lang') lang?: string) {
    return this.homeService.getHomeDashboardData(lang || 'en');
  }

  @Get('featured-video')
  @ApiOperation({ summary: 'Get the promo video card of the app home screen' })
  @ApiQuery({ name: 'lang', required: false, enum: ['en', 'ar', 'de'] })
  async featuredVideo(@Query('lang') lang?: string) {
    return { success: true, data: await this.featuredVideoService.forApp(lang || 'en') };
  }
}
