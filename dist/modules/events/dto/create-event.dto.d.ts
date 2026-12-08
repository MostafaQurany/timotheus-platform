import { LocalizedContentDto } from './localized-content.dto';
export declare class CreateEventDto {
    title?: LocalizedContentDto;
    description?: LocalizedContentDto;
    shortDescription?: LocalizedContentDto;
    coverImage?: string | null;
    category?: string | null;
    startAt?: string | null;
    endAt?: string | null;
    location?: LocalizedContentDto | null;
    registrationUrl?: string | null;
    additionalInfo?: LocalizedContentDto | null;
}
