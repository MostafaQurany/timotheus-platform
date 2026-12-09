import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminRolesGuard } from '../../../common/guards/admin-roles.guard';
import { BibleService } from '../services/bible.service';
import { UpdateBibleTranslationDto } from '../dto/update-bible-translation.dto';

@ApiTags('Admin Holy Bible')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), AdminRolesGuard)
@Controller('api/v1/admin/bible')
export class AdminBibleController {
  constructor(private readonly bibleService: BibleService) {}

  @Get('translations')
  @ApiOperation({ summary: 'List configured Bible translations and licensing metadata' })
  async getTranslations() {
    return { data: { items: await this.bibleService.getTranslations(true) } };
  }

  @Patch('translations/:id/enabled')
  @ApiOperation({ summary: 'Enable or disable an approved Bible translation' })
  async setTranslationEnabled(
    @Param('id') id: string,
    @Body() body: UpdateBibleTranslationDto,
  ) {
    return { data: await this.bibleService.setTranslationEnabled(id, body.isEnabled) };
  }

  @Post('sync')
  @ApiOperation({ summary: 'Synchronize approved translations from the Bible provider catalog' })
  async syncTranslations() {
    return { data: await this.bibleService.syncTranslations() };
  }

  @Get('sync-logs')
  @ApiOperation({ summary: 'List Bible translation synchronization logs' })
  async getSyncLogs() {
    return { data: { items: await this.bibleService.getSyncLogs() } };
  }
}
