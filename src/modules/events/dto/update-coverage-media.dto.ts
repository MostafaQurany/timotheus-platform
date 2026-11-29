import { PartialType } from '@nestjs/swagger';
import { AddCoverageMediaDto } from './add-coverage-media.dto';

export class UpdateCoverageMediaDto extends PartialType(AddCoverageMediaDto) {}
