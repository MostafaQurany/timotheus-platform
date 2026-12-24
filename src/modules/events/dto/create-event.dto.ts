import { Type } from 'class-transformer';
import {
  IsObject,
  IsBoolean,
  IsOptional,
  IsString,
  IsUrl,
  IsDateString,
  Matches,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { LocalizedContentDto } from './localized-content.dto';

export class CreateEventDto {
  @IsOptional()
  @IsBoolean()
  visibleOnWebsite?: boolean;

  @IsOptional()
  @IsBoolean()
  visibleOnMobile?: boolean;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => LocalizedContentDto)
  title?: LocalizedContentDto;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => LocalizedContentDto)
  description?: LocalizedContentDto;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => LocalizedContentDto)
  shortDescription?: LocalizedContentDto;

  @IsOptional()
  @IsUrl({
    protocols: ['http', 'https'],
    require_protocol: true,
    require_tld: false,
  })
  @MaxLength(2048)
  coverImage?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string | null;

  @IsOptional()
  @IsDateString()
  @Matches(/(?:Z|[+-]\d{2}:\d{2})$/)
  startAt?: string | null;

  @IsOptional()
  @IsDateString()
  @Matches(/(?:Z|[+-]\d{2}:\d{2})$/)
  endAt?: string | null;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => LocalizedContentDto)
  location?: LocalizedContentDto | null;

  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false })
  @MaxLength(2048)
  registrationUrl?: string | null;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => LocalizedContentDto)
  additionalInfo?: LocalizedContentDto | null;
}
