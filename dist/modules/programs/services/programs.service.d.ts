import { Repository } from 'typeorm';
import { ProgramEntity, ProgramType } from '../entities/program.entity';
export declare class ProgramsService {
    private readonly programRepo;
    constructor(programRepo: Repository<ProgramEntity>);
    getAllPrograms(): Promise<ProgramEntity[]>;
    getFeaturedPrograms(): Promise<{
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
        actionRoute: string;
    }[]>;
}
