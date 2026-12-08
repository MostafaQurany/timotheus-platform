import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserLanguage } from '../../../common/enums/user-language.enum';

export class RegisterDto {
  @ApiProperty({ example: 'Timothy Paul', description: 'User full name' })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({
    enum: UserLanguage,
    required: false,
    example: UserLanguage.ENGLISH,
  })
  @IsOptional()
  @IsEnum(UserLanguage)
  preferredLanguage?: UserLanguage;

  @ApiProperty({ example: 'student@timotheus.org', description: 'User unique email' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'SecretP@ss123', description: 'Account password (minimum 8 characters)' })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  password: string;
}
