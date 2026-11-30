import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { AiLanguage } from '../constants/ai-assistant.constants';

export class UpdateAiConfigurationDto {
  @IsOptional()
  @IsBoolean()
  aiEnabled?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  generationProvider?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  generationModel?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  embeddingProvider?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  embeddingModel?: string | null;

  @IsOptional()
  @IsIn(['en', 'ar', 'de'])
  defaultLanguage?: AiLanguage;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(8192)
  maxOutputTokens?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  ragTopK?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  similarityThreshold?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(4000)
  maxMessageLength?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1000)
  maxRequestsPerUser?: number;

  @IsOptional()
  @IsBoolean()
  whatsappEnabled?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  academyWhatsappNumber?: string | null;
}
