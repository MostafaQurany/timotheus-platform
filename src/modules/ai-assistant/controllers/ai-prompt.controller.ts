import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AdminRolesGuard } from '../../../common/guards/admin-roles.guard';
import { AdminRequest } from '../../admin/types/admin-request.type';
import {
  CreatePromptVersionDto,
  UpdatePromptVersionDto,
} from '../dto/prompt-version.dto';
import { AiPromptService } from '../services/ai-prompt.service';

@ApiTags('Admin AI Prompts')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), AdminRolesGuard)
@Controller('api/v1/admin/ai/prompts')
export class AiPromptController {
  constructor(private readonly promptService: AiPromptService) {}

  @Get()
  async list() {
    return { success: true, data: await this.promptService.list() };
  }

  @Post()
  async create(
    @Body() dto: CreatePromptVersionDto,
    @Req() request: AdminRequest,
  ) {
    return {
      success: true,
      data: await this.promptService.create(dto, request.user.id),
    };
  }

  @Patch(':id')
  async updateDraft(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePromptVersionDto,
  ) {
    return {
      success: true,
      data: await this.promptService.updateDraft(id, dto),
    };
  }

  @Post(':id/publish')
  async publish(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: AdminRequest,
  ) {
    return {
      success: true,
      data: await this.promptService.publish(id, request.user.id),
    };
  }

  @Post(':id/rollback')
  async rollback(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: AdminRequest,
  ) {
    return {
      success: true,
      data: await this.promptService.rollback(id, request.user.id),
    };
  }
}
