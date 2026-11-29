import { IsOptional, IsString, MaxLength } from 'class-validator';

export class LocalizedContentDto {
  @IsOptional()
  @IsString()
  @MaxLength(10000)
  en?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10000)
  ar?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10000)
  de?: string;
}
