import {
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { AiLanguage } from '../constants/ai-assistant.constants';

export class CreateKnowledgeDocumentDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;

  @IsIn(['en', 'ar', 'de'])
  language: AiLanguage;
}

export class UpdateKnowledgeDocumentDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;

  @IsOptional()
  @IsIn(['en', 'ar', 'de'])
  language?: AiLanguage;
}

export interface UploadedKnowledgeFile {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
  size: number;
}
