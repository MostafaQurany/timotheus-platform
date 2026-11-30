import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminRolesGuard } from '../../../common/guards/admin-roles.guard';
import { AiConversationFiltersDto } from '../dto/ai-conversation-filters.dto';
import { UpdateAiConfigurationDto } from '../dto/update-ai-configuration.dto';
import { AiAssistantService } from '../services/ai-assistant.service';

@ApiTags('Admin AI Assistant')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), AdminRolesGuard)
@Controller('api/v1/admin/ai')
export class AiAdminController {
  constructor(private readonly aiAssistantService: AiAssistantService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Get real AI module overview metrics' })
  async getOverview() {
    return {
      success: true,
      data: await this.aiAssistantService.getAdminOverview(),
    };
  }

  @Get('configuration')
  async getConfiguration() {
    const configuration = await this.aiAssistantService.getConfiguration();
    return {
      success: true,
      data: {
        aiEnabled: configuration.aiEnabled,
        generationProvider: configuration.generationProvider,
        generationModel: configuration.generationModel,
        embeddingProvider: configuration.embeddingProvider,
        embeddingModel: configuration.embeddingModel,
        defaultLanguage: configuration.defaultLanguage,
        maxOutputTokens: configuration.maxOutputTokens,
        ragTopK: configuration.ragTopK,
        similarityThreshold: configuration.similarityThreshold,
        maxMessageLength: configuration.maxMessageLength,
        maxRequestsPerUser: configuration.maxRequestsPerUser,
        whatsappEnabled: configuration.whatsappEnabled,
        academyWhatsappNumber: configuration.academyWhatsappNumber,
        generationCredentialConfigured: Boolean(
          process.env.AI_GENERATION_API_KEY?.trim(),
        ),
        embeddingCredentialConfigured: Boolean(
          process.env.AI_EMBEDDING_API_KEY?.trim(),
        ),
      },
    };
  }

  @Patch('configuration')
  @ApiOperation({ summary: 'Update safe AI assistant settings' })
  async updateConfiguration(@Body() dto: UpdateAiConfigurationDto) {
    const configuration =
      await this.aiAssistantService.updateConfiguration(dto);
    return {
      success: true,
      data: {
        aiEnabled: configuration.aiEnabled,
        generationProvider: configuration.generationProvider,
        generationModel: configuration.generationModel,
        embeddingProvider: configuration.embeddingProvider,
        embeddingModel: configuration.embeddingModel,
        defaultLanguage: configuration.defaultLanguage,
        maxOutputTokens: configuration.maxOutputTokens,
        ragTopK: configuration.ragTopK,
        similarityThreshold: configuration.similarityThreshold,
        maxMessageLength: configuration.maxMessageLength,
        maxRequestsPerUser: configuration.maxRequestsPerUser,
        whatsappEnabled: configuration.whatsappEnabled,
        academyWhatsappNumber: configuration.academyWhatsappNumber,
      },
    };
  }

  @Get('conversations')
  async listConversations(@Query() filters: AiConversationFiltersDto) {
    return {
      success: true,
      data: await this.aiAssistantService.listAdminConversations(filters),
    };
  }

  @Get('conversations/:id')
  async getConversation(
    @Param('id', ParseUUIDPipe) conversationId: string,
  ) {
    return {
      success: true,
      data: await this.aiAssistantService.getAdminConversation(conversationId),
    };
  }

  @Get('usage')
  async getUsage() {
    return {
      success: true,
      data: await this.aiAssistantService.getUsageSummary(),
    };
  }
}
