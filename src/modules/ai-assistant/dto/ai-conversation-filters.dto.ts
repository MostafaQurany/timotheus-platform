import { Transform } from 'class-transformer';
import { IsDateString, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { AiChannel, AiConversationStatus } from '../constants/ai-assistant.constants';

export class AiConversationFiltersDto {
  @IsOptional()
  @IsIn(Object.values(AiChannel))
  channel?: AiChannel;

  @IsOptional()
  @IsIn(Object.values(AiConversationStatus))
  status?: AiConversationStatus;

  @IsOptional()
  @IsIn(['en', 'ar', 'de'])
  language?: string;

  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @IsOptional()
  @IsDateString()
  dateTo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsIn([true, false])
  failedOnly?: boolean;
}
