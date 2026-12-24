import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class EventQueryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;

  @IsOptional()
  @IsIn(['all', 'upcoming', 'past'])
  type: 'all' | 'upcoming' | 'past' = 'all';

  @IsOptional()
  @IsIn(['en', 'ar', 'de'])
  lang = 'en';

  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;

  @IsOptional()
  @IsIn(['draft', 'published', 'archived'])
  status?: 'draft' | 'published' | 'archived';

  /** Admin list only: the events of one dashboard. Events hidden everywhere are in both. */
  @IsOptional()
  @IsIn(['website', 'mobile'])
  channel?: 'website' | 'mobile';
}
