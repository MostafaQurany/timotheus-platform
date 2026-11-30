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
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { CreateConversationDto } from '../dto/create-conversation.dto';
import { SendMessageDto } from '../dto/send-message.dto';
import { AiAssistantService } from '../services/ai-assistant.service';

type AuthenticatedRequest = Request & { user: { id: string } };

@ApiTags('AI Assistant')
@Controller('api/v1/ai')
export class AiChatController {
  constructor(private readonly aiAssistantService: AiAssistantService) {}

  @Get('status')
  @ApiOperation({ summary: 'Get public AI assistant availability' })
  async getStatus() {
    return {
      success: true,
      data: await this.aiAssistantService.getPublicStatus(),
    };
  }

  @Post('conversations')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create an in-app AI conversation' })
  async createConversation(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateConversationDto,
  ) {
    return {
      success: true,
      data: await this.aiAssistantService.createConversation(
        request.user.id,
        dto,
      ),
    };
  }

  @Get('conversations')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List the authenticated user conversations' })
  async listConversations(@Req() request: AuthenticatedRequest) {
    return {
      success: true,
      data: await this.aiAssistantService.listUserConversations(
        request.user.id,
      ),
    };
  }

  @Get('conversations/:id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  async getConversation(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) conversationId: string,
  ) {
    return {
      success: true,
      data: await this.aiAssistantService.getUserConversation(
        request.user.id,
        conversationId,
      ),
    };
  }

  @Get('conversations/:id/messages')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  async getMessages(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) conversationId: string,
  ) {
    return {
      success: true,
      data: await this.aiAssistantService.getUserMessages(
        request.user.id,
        conversationId,
      ),
    };
  }

  @Post('conversations/:id/messages')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Send a message to the AI assistant' })
  async sendMessage(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) conversationId: string,
    @Body() dto: SendMessageDto,
  ) {
    return {
      success: true,
      data: await this.aiAssistantService.sendMessage(
        request.user.id,
        conversationId,
        dto,
      ),
    };
  }

  @Patch('conversations/:id/archive')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  async archiveConversation(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) conversationId: string,
  ) {
    return {
      success: true,
      data: await this.aiAssistantService.archiveConversation(
        request.user.id,
        conversationId,
      ),
    };
  }
}
