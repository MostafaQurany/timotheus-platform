"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiKnowledgeService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const node_crypto_1 = require("node:crypto");
const promises_1 = require("node:fs/promises");
const node_path_1 = require("node:path");
const mammoth_1 = require("mammoth");
const pdf_parse_1 = require("pdf-parse");
const typeorm_2 = require("typeorm");
const ai_assistant_constants_1 = require("../constants/ai-assistant.constants");
const ai_configuration_entity_1 = require("../entities/ai-configuration.entity");
const ai_knowledge_chunk_entity_1 = require("../entities/ai-knowledge-chunk.entity");
const ai_knowledge_document_entity_1 = require("../entities/ai-knowledge-document.entity");
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const FILE_RULES = {
    '.pdf': ['application/pdf'],
    '.docx': [
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
    '.txt': ['text/plain'],
    '.md': ['text/markdown', 'text/x-markdown', 'text/plain'],
};
let AiKnowledgeService = class AiKnowledgeService {
    constructor(documentRepository, chunkRepository, configurationRepository, dataSource, configService) {
        this.documentRepository = documentRepository;
        this.chunkRepository = chunkRepository;
        this.configurationRepository = configurationRepository;
        this.dataSource = dataSource;
        this.configService = configService;
    }
    async list() {
        const documents = await this.documentRepository.find({
            order: { updatedAt: 'DESC' },
            take: 200,
        });
        return documents.map((document) => this.toSafeDocument(document));
    }
    async upload(file, dto, uploadedBy) {
        if (!file)
            throw new common_1.BadRequestException('A knowledge document is required');
        const extension = this.validateFile(file);
        const storedFileName = `${(0, node_crypto_1.randomUUID)()}${extension}`;
        const storedFilePath = this.getStoredFilePath(storedFileName);
        await (0, promises_1.mkdir)(this.getStorageDirectory(), { recursive: true });
        await (0, promises_1.writeFile)(storedFilePath, file.buffer, { flag: 'wx' });
        const document = this.documentRepository.create({
            title: dto.title?.trim() || file.originalname.slice(0, 200),
            description: dto.description?.trim() || null,
            category: dto.category?.trim() || 'general',
            language: dto.language,
            originalFileName: file.originalname.slice(0, 255),
            storedFileName,
            fileType: file.mimetype,
            fileSize: file.size,
            extractedText: null,
            processingStatus: ai_assistant_constants_1.AiKnowledgeProcessingStatus.UPLOADED,
            uploadedBy,
            reviewedBy: null,
            failureCode: null,
        });
        try {
            const saved = await this.documentRepository.save(document);
            return this.toSafeDocument(saved);
        }
        catch (error) {
            await (0, promises_1.unlink)(storedFilePath);
            throw error;
        }
    }
    async getOne(id) {
        const document = await this.requireDocument(id);
        return this.toSafeDocument(document);
    }
    async getPreview(id) {
        const document = await this.documentRepository
            .createQueryBuilder('document')
            .addSelect('document.extractedText')
            .where('document.id = :id', { id })
            .getOne();
        if (!document)
            throw new common_1.NotFoundException('Knowledge document not found');
        return {
            ...this.toSafeDocument(document),
            extractedText: document.extractedText,
            chunks: await this.chunkRepository
                .createQueryBuilder('chunk')
                .select([
                'chunk.id',
                'chunk.chunkIndex',
                'chunk.chunkContent',
                'chunk.language',
                'chunk.metadata',
                'chunk.createdAt',
            ])
                .where('chunk.documentId = :id', { id })
                .orderBy('chunk.chunkIndex', 'ASC')
                .getMany(),
        };
    }
    async update(id, dto) {
        const document = await this.requireDocument(id);
        if (document.processingStatus === ai_assistant_constants_1.AiKnowledgeProcessingStatus.ARCHIVED) {
            throw new common_1.ConflictException('Archived knowledge documents cannot be edited');
        }
        Object.assign(document, dto);
        const saved = await this.documentRepository.save(document);
        return this.toSafeDocument(saved);
    }
    async process(id) {
        const document = await this.documentRepository
            .createQueryBuilder('document')
            .addSelect('document.storedFileName')
            .where('document.id = :id', { id })
            .getOne();
        if (!document)
            throw new common_1.NotFoundException('Knowledge document not found');
        if (document.processingStatus === ai_assistant_constants_1.AiKnowledgeProcessingStatus.ARCHIVED) {
            throw new common_1.ConflictException('Archived knowledge documents cannot be processed');
        }
        document.processingStatus = ai_assistant_constants_1.AiKnowledgeProcessingStatus.EXTRACTING;
        document.failureCode = null;
        await this.documentRepository.save(document);
        let extractedText;
        try {
            const fileBuffer = await (0, promises_1.readFile)(this.getStoredFilePath(document.storedFileName));
            extractedText = await this.extractText(document.fileType, fileBuffer);
        }
        catch {
            document.processingStatus = ai_assistant_constants_1.AiKnowledgeProcessingStatus.FAILED;
            document.failureCode = 'DOCUMENT_EXTRACTION_FAILED';
            await this.documentRepository.save(document);
            throw new common_1.BadRequestException({
                success: false,
                code: 'DOCUMENT_EXTRACTION_FAILED',
            });
        }
        const cleanedText = this.cleanText(extractedText);
        if (!cleanedText) {
            document.processingStatus = ai_assistant_constants_1.AiKnowledgeProcessingStatus.FAILED;
            document.failureCode = 'DOCUMENT_EMPTY';
            await this.documentRepository.save(document);
            throw new common_1.BadRequestException({
                success: false,
                code: 'DOCUMENT_EMPTY',
            });
        }
        const chunks = this.createChunks(document, cleanedText);
        await this.dataSource.transaction(async (manager) => {
            const chunkRepository = manager.getRepository(ai_knowledge_chunk_entity_1.AiKnowledgeChunkEntity);
            await chunkRepository.delete({ documentId: id });
            await chunkRepository.save(chunks);
            document.extractedText = cleanedText;
            document.processingStatus = ai_assistant_constants_1.AiKnowledgeProcessingStatus.PENDING_EMBEDDING;
            await manager.getRepository(ai_knowledge_document_entity_1.AiKnowledgeDocumentEntity).save(document);
        });
        return this.toSafeDocument(document);
    }
    async publish(id, reviewedBy) {
        const document = await this.requireDocument(id);
        if (document.processingStatus !== ai_assistant_constants_1.AiKnowledgeProcessingStatus.INDEXED) {
            throw new common_1.ConflictException({
                success: false,
                code: 'KNOWLEDGE_DOCUMENT_NOT_INDEXED',
            });
        }
        document.processingStatus = ai_assistant_constants_1.AiKnowledgeProcessingStatus.PUBLISHED;
        document.reviewedBy = reviewedBy;
        return this.toSafeDocument(await this.documentRepository.save(document));
    }
    async archive(id) {
        const document = await this.requireDocument(id);
        document.processingStatus = ai_assistant_constants_1.AiKnowledgeProcessingStatus.ARCHIVED;
        return this.toSafeDocument(await this.documentRepository.save(document));
    }
    async getWhatsAppPublicStatus() {
        const configuration = await this.configurationRepository.findOne({
            where: { id: 'default' },
        });
        return {
            enabled: (configuration?.whatsappEnabled ??
                this.configService.get('WHATSAPP_ENABLED') === 'true') &&
                Boolean(this.configService.get('WHATSAPP_PHONE_NUMBER_ID')?.trim() &&
                    this.configService.get('WHATSAPP_ACCESS_TOKEN')?.trim()),
        };
    }
    async requireDocument(id) {
        const document = await this.documentRepository.findOne({ where: { id } });
        if (!document)
            throw new common_1.NotFoundException('Knowledge document not found');
        return document;
    }
    validateFile(file) {
        const extension = file.originalname.slice(file.originalname.lastIndexOf('.')).toLowerCase();
        const allowedMimeTypes = FILE_RULES[extension];
        if (!allowedMimeTypes || !allowedMimeTypes.includes(file.mimetype)) {
            throw new common_1.BadRequestException('Unsupported knowledge document type');
        }
        if (file.size !== file.buffer.length || file.size <= 0 || file.size > MAX_FILE_SIZE) {
            throw new common_1.BadRequestException('Knowledge documents must be between 1 byte and 10 MB');
        }
        const signatureIsValid = (extension === '.pdf' && file.buffer.toString('latin1', 0, 5) === '%PDF-') ||
            (extension === '.docx' &&
                file.buffer.length >= 4 &&
                file.buffer[0] === 0x50 &&
                file.buffer[1] === 0x4b) ||
            ((extension === '.txt' || extension === '.md') &&
                this.isValidUtf8(file.buffer));
        if (!signatureIsValid) {
            throw new common_1.BadRequestException('Document content does not match its file type');
        }
        return extension;
    }
    async extractText(mimeType, buffer) {
        if (mimeType === 'application/pdf') {
            const result = await (0, pdf_parse_1.default)(buffer);
            return result.text;
        }
        if (mimeType ===
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            const result = await mammoth_1.default.extractRawText({ buffer });
            return result.value;
        }
        return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
    }
    cleanText(value) {
        return value
            .replace(/\u0000/g, '')
            .replace(/\r\n?/g, '\n')
            .replace(/[ \t]+\n/g, '\n')
            .replace(/\n{3,}/g, '\n\n')
            .trim();
    }
    createChunks(document, text) {
        const chunkSize = Number(this.configService.get('AI_RAG_CHUNK_SIZE') ?? 1200);
        const overlap = Number(this.configService.get('AI_RAG_CHUNK_OVERLAP') ?? 150);
        if (!Number.isInteger(chunkSize) ||
            !Number.isInteger(overlap) ||
            chunkSize < 100 ||
            overlap < 0 ||
            overlap >= chunkSize) {
            throw new common_1.ServiceUnavailableException('Invalid AI chunking configuration');
        }
        const chunks = [];
        for (let start = 0, chunkIndex = 0; start < text.length; chunkIndex += 1) {
            const end = Math.min(start + chunkSize, text.length);
            chunks.push(this.chunkRepository.create({
                documentId: document.id,
                chunkContent: text.slice(start, end),
                chunkIndex,
                language: document.language,
                metadata: { title: document.title, category: document.category },
                embedding: null,
            }));
            if (end === text.length)
                break;
            start = end - overlap;
        }
        return chunks;
    }
    isValidUtf8(buffer) {
        try {
            new TextDecoder('utf-8', { fatal: true }).decode(buffer);
            return true;
        }
        catch {
            return false;
        }
    }
    getStorageDirectory() {
        const uploadsDirectory = (0, node_path_1.resolve)(this.configService.get('UPLOADS_DIR', 'uploads'));
        const configuredDirectory = this.configService
            .get('AI_KNOWLEDGE_UPLOADS_DIR')
            ?.trim();
        const storageDirectory = (0, node_path_1.resolve)(configuredDirectory ||
            (0, node_path_1.resolve)(uploadsDirectory, '..', 'ai-knowledge-storage'));
        const relativePath = (0, node_path_1.relative)(uploadsDirectory, storageDirectory);
        if (relativePath === '' ||
            (!relativePath.startsWith('..') && !(0, node_path_1.isAbsolute)(relativePath))) {
            throw new Error('AI_KNOWLEDGE_UPLOADS_DIR must be outside the publicly served UPLOADS_DIR');
        }
        return storageDirectory;
    }
    getStoredFilePath(fileName) {
        if (!/^[0-9a-f-]{36}\.(pdf|docx|txt|md)$/i.test(fileName)) {
            throw new common_1.BadRequestException('Invalid stored knowledge document name');
        }
        return (0, node_path_1.resolve)(this.getStorageDirectory(), fileName);
    }
    toSafeDocument(document) {
        return {
            id: document.id,
            title: document.title,
            description: document.description,
            category: document.category,
            language: document.language,
            originalFileName: document.originalFileName,
            fileType: document.fileType,
            fileSize: document.fileSize,
            processingStatus: document.processingStatus,
            uploadedBy: document.uploadedBy,
            reviewedBy: document.reviewedBy,
            failureCode: document.failureCode,
            createdAt: document.createdAt,
            updatedAt: document.updatedAt,
        };
    }
};
exports.AiKnowledgeService = AiKnowledgeService;
exports.AiKnowledgeService = AiKnowledgeService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(ai_knowledge_document_entity_1.AiKnowledgeDocumentEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(ai_knowledge_chunk_entity_1.AiKnowledgeChunkEntity)),
    __param(2, (0, typeorm_1.InjectRepository)(ai_configuration_entity_1.AiConfigurationEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource,
        config_1.ConfigService])
], AiKnowledgeService);
//# sourceMappingURL=ai-knowledge.service.js.map