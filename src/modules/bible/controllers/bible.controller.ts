import { Controller, Get, Param, ParseIntPipe, Res } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { BibleService } from '../services/bible.service';

@ApiTags('Holy Bible')
@Controller('api/v1/bible')
export class BibleController {
  constructor(private readonly bibleService: BibleService) {}

  @Get('translations')
  @ApiOperation({ summary: 'List the approved public-domain Bible translations' })
  async getTranslations() {
    return { data: { items: await this.bibleService.getTranslations() } };
  }

  @Get('translations/:id/books')
  @ApiOperation({ summary: 'List books in a Bible translation' })
  @ApiParam({ name: 'id', example: 'BSB' })
  async getBooks(@Param('id') id: string) {
    return { data: await this.bibleService.getBooks(id) };
  }

  @Get('translations/:id/books/:bookId/chapters/:chapterNumber')
  @ApiOperation({ summary: 'Get a Bible chapter in simplified verse format' })
  async getChapter(
    @Param('id') id: string,
    @Param('bookId') bookId: string,
    @Param('chapterNumber', ParseIntPipe) chapterNumber: number,
  ) {
    return { data: await this.bibleService.getChapter(id, bookId, chapterNumber) };
  }

  @Get('translations/:id/download')
  @ApiOperation({ summary: 'Redirect to the complete authorized offline translation package' })
  async download(@Param('id') id: string, @Res() response: Response) {
    const url = await this.bibleService.getDownloadUrl(id);
    return response.redirect(302, url);
  }
}
