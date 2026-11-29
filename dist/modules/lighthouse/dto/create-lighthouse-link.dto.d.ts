import { LocalizedContentDto } from './localized-content.dto';
export declare class CreateLighthouseLinkDto {
    title?: LocalizedContentDto;
    description?: LocalizedContentDto;
    icon?: string | null;
    imageUrl?: string | null;
    destinationUrl?: string | null;
    sortOrder?: number;
}
