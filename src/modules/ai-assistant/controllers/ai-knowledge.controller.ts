import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdminRequest } from '../../admin/types/admin-request.type';
import { AdminRolesGuard } from '../../../common/guards/admin-roles.guard';
import {
  CreateKnowledgeDocumentDto,
  UpdateKnowledgeDocumentDto,
  UploadedKnowledgeFile,
} from '../dto/knowledge-document.dto';
import { AiKnowledgeService } from '../services/ai-knowledge.service';

@ApiTags('Admin AI Knowledge')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), AdminRolesGuard)
@Controller('api/v1/admin/ai/knowledge')
export class AiKnowledgeController {
  constructor(private readonly knowledgeService: AiKnowledgeService) {}

  @Get()
  async list() {
    return { success: true, data: await this.knowledgeService.list() };
  }

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload a knowledge document for review' })
  async upload(
    @UploadedFile() file: UploadedKnowledgeFile | undefined,
    @Body() dto: CreateKnowledgeDocumentDto,
    @Req() request: AdminRequest,
  ) {
    return {
      success: true,
      data: await this.knowledgeService.upload(
        file,
        dto,
        request.user.id,
      ),
    };
  }

  @Get(':id/preview')
  async preview(@Param('id', ParseUUIDPipe) id: string) {
    return { success: true, data: await this.knowledgeService.getPreview(id) };
  }

  @Get(':id')
  async getOne(@Param('id', ParseUUIDPipe) id: string) {
    return { success: true, data: await this.knowledgeService.getOne(id) };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateKnowledgeDocumentDto,
  ) {
    return { success: true, data: await this.knowledgeService.update(id, dto) };
  }

  @Post(':id/process')
  async process(@Param('id', ParseUUIDPipe) id: string) {
    return { success: true, data: await this.knowledgeService.process(id) };
  }

  @Post(':id/retry')
  async retry(@Param('id', ParseUUIDPipe) id: string) {
    return { success: true, data: await this.knowledgeService.process(id) };
  }

  @Post(':id/publish')
  async publish(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: AdminRequest,
  ) {
    return {
      success: true,
      data: await this.knowledgeService.publish(id, request.user.id),
    };
  }

  @Post(':id/archive')
  async archive(@Param('id', ParseUUIDPipe) id: string) {
    return { success: true, data: await this.knowledgeService.archive(id) };
  }
}
