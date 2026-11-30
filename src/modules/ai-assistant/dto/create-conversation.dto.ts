import { IsIn, IsOptional } from 'class-validator';
import { AiLanguage } from '../constants/ai-assistant.constants';

export class CreateConversationDto {
  @IsOptional()
  @IsIn(['en', 'ar', 'de'])
  language?: AiLanguage;
}
