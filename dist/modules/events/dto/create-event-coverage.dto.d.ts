import { LocalizedContentDto } from './localized-content.dto';
export declare class CreateEventCoverageDto {
    title: LocalizedContentDto;
    description?: LocalizedContentDto | null;
    eventId?: string | null;
}
