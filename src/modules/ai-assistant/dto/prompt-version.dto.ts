import { IsIn, IsString, MaxLength, MinLength } from 'class-validator';

export class CreatePromptVersionDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  promptName: string;

  @IsString()
  @MinLength(1)
  @MaxLength(20000)
  content: string;

  @IsIn(['en', 'ar', 'de'])
  language: string;
}

export class UpdatePromptVersionDto {
  @IsString()
  @MinLength(1)
  @MaxLength(20000)
  content: string;
}
