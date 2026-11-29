import { Type } from 'class-transformer';
import { IsDefined, IsObject, IsOptional, IsUUID, ValidateNested } from 'class-validator';
import { LocalizedContentDto } from './localized-content.dto';

export class CreateEventCoverageDto {
  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => LocalizedContentDto)
  title: LocalizedContentDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => LocalizedContentDto)
  description?: LocalizedContentDto | null;

  @IsOptional()
  @IsUUID()
  eventId?: string | null;
}
