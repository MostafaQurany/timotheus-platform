import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RefreshTokenDto {
  @ApiProperty({ description: 'Opaque Refresh Token' })
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}
