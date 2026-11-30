import {
  Controller,
  ForbiddenException,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
  ServiceUnavailableException,
  UseGuards,
  RawBodyRequest,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AdminRolesGuard } from '../../../common/guards/admin-roles.guard';
import { AiWhatsappService } from '../services/ai-whatsapp.service';

@ApiTags('WhatsApp Webhook')
@Controller('webhooks/whatsapp')
export class WhatsappWebhookController {
  constructor(private readonly whatsappService: AiWhatsappService) {}

  @Get()
  verify(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') token: string,
    @Query('hub.challenge') challenge: string,
  ) {
    return this.whatsappService.verifyWebhook(mode, token, challenge);
  }

  @Post()
  async receive(
    @Req() request: RawBodyRequest<Request>,
    @Headers('x-hub-signature-256') signature?: string,
  ) {
    if (
      !this.whatsappService.verifySignature(
        request.rawBody,
        signature,
      )
    ) {
      throw new ForbiddenException({
        success: false,
        code: 'WHATSAPP_INVALID_SIGNATURE',
      });
    }
    return {
      success: true,
      data: await this.whatsappService.receiveWebhook(request.body),
    };
  }
}

@ApiTags('Admin AI WhatsApp')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), AdminRolesGuard)
@Controller('api/v1/admin/ai/whatsapp')
export class AdminWhatsappController {
  constructor(private readonly whatsappService: AiWhatsappService) {}

  @Get('status')
  async getStatus() {
    return {
      success: true,
      data: await this.whatsappService.getAdminStatus(),
    };
  }

  @Post('events/:id/retry')
  async retryEvent(@Param('id', ParseUUIDPipe) id: string) {
    const event = await this.whatsappService.retryEvent(id);
    if (!event) {
      throw new ServiceUnavailableException('Webhook retry did not persist a status');
    }
    return { success: true, data: event };
  }
}
