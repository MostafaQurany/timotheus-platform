import { IsEmail, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'student@timotheus.org', description: 'User account email' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}
