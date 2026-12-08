import { MigrationInterface, QueryRunner } from 'typeorm';
export declare class CreateAiAssistantSchema1764500000000 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(): Promise<void>;
}
