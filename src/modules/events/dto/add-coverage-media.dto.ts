import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsUrl, Max, Min } from 'class-validator';
import { EventCoverageMediaType } from '../entities/event-coverage-media.entity';

export class AddCoverageMediaDto {
  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false })
  mediaUrl?: string;

  @IsOptional()
  @IsEnum(EventCoverageMediaType)
  mediaType?: EventCoverageMediaType;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(2147483647)
  sortOrder?: number;

  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false })
  thumbnailUrl?: string | null;
}
