export declare enum ProgramType {
    BUILT_ON_THE_ROCK = "built_on_the_rock",
    OPEN_HEAVENS = "open_heavens",
    LANGUAGE_SCHOOL = "language_school"
}
export declare class ProgramEntity {
    id: string;
    type: ProgramType;
    title: {
        en: string;
        ar: string;
        de: string;
    };
    description: {
        en: string;
        ar: string;
        de: string;
    };
    coverImageUrl: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
