export declare class CoverageQueryDto {
    page: number;
    limit: number;
    status?: 'draft' | 'published' | 'archived';
    eventId?: string;
}
