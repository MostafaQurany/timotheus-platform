import { Type } from 'class-transformer';
import { IsBoolean, IsDefined, IsOptional, IsString, IsUrl, MaxLength, ValidateNested } from 'class-validator';
import { LocalizedContentDto } from '../../events/dto/localized-content.dto';

export class SaveFeaturedVideoDto {
  @IsDefined()
  @ValidateNested()
  @Type(() => LocalizedContentDto)
  title: LocalizedContentDto;

  @IsDefined()
  @ValidateNested()
  @Type(() => LocalizedContentDto)
  subtitle: LocalizedContentDto;

  @IsDefined()
  @ValidateNested()
  @Type(() => LocalizedContentDto)
  sourceText: LocalizedContentDto;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  videoUrl?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  thumbnailUrl?: string | null;

  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false })
  @MaxLength(2048)
  academyLinkUrl?: string | null;

  @IsBoolean()
  isEnabled: boolean;
}
