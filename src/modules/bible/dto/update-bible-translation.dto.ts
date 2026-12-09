import { IsBoolean } from 'class-validator';

export class UpdateBibleTranslationDto {
  @IsBoolean()
  isEnabled: boolean;
}
