import { PartialType } from '@nestjs/swagger';
import { CreateEventCoverageDto } from './create-event-coverage.dto';

export class UpdateEventCoverageDto extends PartialType(CreateEventCoverageDto) {}
