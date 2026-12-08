import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { UserLanguage } from '../../../common/enums/user-language.enum';

export class UpdateUserPreferencesDto {
  @ApiProperty({ enum: UserLanguage, example: UserLanguage.ENGLISH })
  @IsEnum(UserLanguage)
  language: UserLanguage;
}
