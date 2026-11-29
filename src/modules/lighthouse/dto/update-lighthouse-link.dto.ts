import { PartialType } from '@nestjs/swagger';
import { CreateLighthouseLinkDto } from './create-lighthouse-link.dto';

export class UpdateLighthouseLinkDto extends PartialType(
  CreateLighthouseLinkDto,
) {}
