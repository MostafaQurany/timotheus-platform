export declare class EventQueryDto {
    page: number;
    limit: number;
    type: 'all' | 'upcoming' | 'past';
    lang: string;
    category?: string;
    status?: 'draft' | 'published' | 'archived';
}
