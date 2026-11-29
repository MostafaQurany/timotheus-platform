import { IsIn } from 'class-validator';

export class RegistrationRangeDto {
  @IsIn(['7', '30', '90'])
  range: '7' | '30' | '90' = '30';
}
