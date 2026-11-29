export declare enum LighthouseLinkStatus {
    DRAFT = "draft",
    PUBLISHED = "published",
    ARCHIVED = "archived"
}
export type LighthouseLocalizedContent = {
    en?: string;
    ar?: string;
    de?: string;
};
export declare class LighthouseLinkEntity {
    id: string;
    title: LighthouseLocalizedContent;
    description: LighthouseLocalizedContent | null;
    icon: string | null;
    imageUrl: string | null;
    destinationUrl: string | null;
    sortOrder: number;
    status: LighthouseLinkStatus;
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;
}
