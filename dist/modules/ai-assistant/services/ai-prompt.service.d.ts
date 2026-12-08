import { DataSource, Repository } from 'typeorm';
import { AiLanguage } from '../constants/ai-assistant.constants';
import { CreatePromptVersionDto, UpdatePromptVersionDto } from '../dto/prompt-version.dto';
import { AiPromptVersionEntity } from '../entities/ai-prompt-version.entity';
export declare class AiPromptService {
    private readonly promptRepository;
    private readonly dataSource;
    constructor(promptRepository: Repository<AiPromptVersionEntity>, dataSource: DataSource);
    list(): Promise<AiPromptVersionEntity[]>;
    getActiveSystemInstruction(language: AiLanguage): Promise<string>;
    create(dto: CreatePromptVersionDto, createdBy: string): Promise<AiPromptVersionEntity>;
    updateDraft(id: string, dto: UpdatePromptVersionDto): Promise<AiPromptVersionEntity>;
    publish(id: string, publishedBy: string): Promise<AiPromptVersionEntity>;
    rollback(id: string, createdBy: string): Promise<AiPromptVersionEntity>;
    private requirePrompt;
}
