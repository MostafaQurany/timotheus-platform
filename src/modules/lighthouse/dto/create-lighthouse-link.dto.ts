import { Type } from 'class-transformer';
import {
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { LocalizedContentDto } from './localized-content.dto';

export class CreateLighthouseLinkDto {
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
  @IsString()
  @MaxLength(100)
  icon?: string | null;

  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false })
  imageUrl?: string | null;

  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false })
  destinationUrl?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2147483647)
  sortOrder?: number;
}
