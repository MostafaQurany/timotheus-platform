import { IsOptional, IsString, MaxLength } from 'class-validator';

export class LocalizedContentDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  en?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  ar?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  de?: string;
}
