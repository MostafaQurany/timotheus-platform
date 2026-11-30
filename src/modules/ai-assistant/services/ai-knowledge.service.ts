import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { isAbsolute, relative, resolve } from 'node:path';
import mammoth from 'mammoth';
import pdfParse from 'pdf-parse';
import { DataSource, Repository } from 'typeorm';
import {
  AiKnowledgeProcessingStatus,
} from '../constants/ai-assistant.constants';
import {
  CreateKnowledgeDocumentDto,
  UpdateKnowledgeDocumentDto,
  UploadedKnowledgeFile,
} from '../dto/knowledge-document.dto';
import { AiConfigurationEntity } from '../entities/ai-configuration.entity';
import { AiKnowledgeChunkEntity } from '../entities/ai-knowledge-chunk.entity';
import { AiKnowledgeDocumentEntity } from '../entities/ai-knowledge-document.entity';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const FILE_RULES = {
  '.pdf': ['application/pdf'],
  '.docx': [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
  '.txt': ['text/plain'],
  '.md': ['text/markdown', 'text/x-markdown', 'text/plain'],
} as const;

@Injectable()
export class AiKnowledgeService {
  constructor(
    @InjectRepository(AiKnowledgeDocumentEntity)
    private readonly documentRepository: Repository<AiKnowledgeDocumentEntity>,
    @InjectRepository(AiKnowledgeChunkEntity)
    private readonly chunkRepository: Repository<AiKnowledgeChunkEntity>,
    @InjectRepository(AiConfigurationEntity)
    private readonly configurationRepository: Repository<AiConfigurationEntity>,
    private readonly dataSource: DataSource,
    private readonly configService: ConfigService,
  ) {}

  async list() {
    const documents = await this.documentRepository.find({
      order: { updatedAt: 'DESC' },
      take: 200,
    });
    return documents.map((document) => this.toSafeDocument(document));
  }

  async upload(
    file: UploadedKnowledgeFile | undefined,
    dto: CreateKnowledgeDocumentDto,
    uploadedBy: string,
  ) {
    if (!file) throw new BadRequestException('A knowledge document is required');
    const extension = this.validateFile(file);
    const storedFileName = `${randomUUID()}${extension}`;
    const storedFilePath = this.getStoredFilePath(storedFileName);
    await mkdir(this.getStorageDirectory(), { recursive: true });
    await writeFile(storedFilePath, file.buffer, { flag: 'wx' });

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
      processingStatus: AiKnowledgeProcessingStatus.UPLOADED,
      uploadedBy,
      reviewedBy: null,
      failureCode: null,
    });
    try {
      const saved = await this.documentRepository.save(document);
      return this.toSafeDocument(saved);
    } catch (error) {
      await unlink(storedFilePath);
      throw error;
    }
  }

  async getOne(id: string) {
    const document = await this.requireDocument(id);
    return this.toSafeDocument(document);
  }

  async getPreview(id: string) {
    const document = await this.documentRepository
      .createQueryBuilder('document')
      .addSelect('document.extractedText')
      .where('document.id = :id', { id })
      .getOne();
    if (!document) throw new NotFoundException('Knowledge document not found');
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

  async update(id: string, dto: UpdateKnowledgeDocumentDto) {
    const document = await this.requireDocument(id);
    if (document.processingStatus === AiKnowledgeProcessingStatus.ARCHIVED) {
      throw new ConflictException('Archived knowledge documents cannot be edited');
    }
    Object.assign(document, dto);
    const saved = await this.documentRepository.save(document);
    return this.toSafeDocument(saved);
  }

  async process(id: string) {
    const document = await this.documentRepository
      .createQueryBuilder('document')
      .addSelect('document.storedFileName')
      .where('document.id = :id', { id })
      .getOne();
    if (!document) throw new NotFoundException('Knowledge document not found');
    if (document.processingStatus === AiKnowledgeProcessingStatus.ARCHIVED) {
      throw new ConflictException('Archived knowledge documents cannot be processed');
    }
    document.processingStatus = AiKnowledgeProcessingStatus.EXTRACTING;
    document.failureCode = null;
    await this.documentRepository.save(document);

    let extractedText: string;
    try {
      const fileBuffer = await readFile(
        this.getStoredFilePath(document.storedFileName),
      );
      extractedText = await this.extractText(document.fileType, fileBuffer);
    } catch {
      document.processingStatus = AiKnowledgeProcessingStatus.FAILED;
      document.failureCode = 'DOCUMENT_EXTRACTION_FAILED';
      await this.documentRepository.save(document);
      throw new BadRequestException({
        success: false,
        code: 'DOCUMENT_EXTRACTION_FAILED',
      });
    }

    const cleanedText = this.cleanText(extractedText);
    if (!cleanedText) {
      document.processingStatus = AiKnowledgeProcessingStatus.FAILED;
      document.failureCode = 'DOCUMENT_EMPTY';
      await this.documentRepository.save(document);
      throw new BadRequestException({
        success: false,
        code: 'DOCUMENT_EMPTY',
      });
    }

    const chunks = this.createChunks(document, cleanedText);
    await this.dataSource.transaction(async (manager) => {
      const chunkRepository = manager.getRepository(AiKnowledgeChunkEntity);
      await chunkRepository.delete({ documentId: id });
      await chunkRepository.save(chunks);
      document.extractedText = cleanedText;
      document.processingStatus = AiKnowledgeProcessingStatus.PENDING_EMBEDDING;
      await manager.getRepository(AiKnowledgeDocumentEntity).save(document);
    });
    return this.toSafeDocument(document);
  }

  async publish(id: string, reviewedBy: string) {
    const document = await this.requireDocument(id);
    if (document.processingStatus !== AiKnowledgeProcessingStatus.INDEXED) {
      throw new ConflictException({
        success: false,
        code: 'KNOWLEDGE_DOCUMENT_NOT_INDEXED',
      });
    }
    document.processingStatus = AiKnowledgeProcessingStatus.PUBLISHED;
    document.reviewedBy = reviewedBy;
    return this.toSafeDocument(await this.documentRepository.save(document));
  }

  async archive(id: string) {
    const document = await this.requireDocument(id);
    document.processingStatus = AiKnowledgeProcessingStatus.ARCHIVED;
    return this.toSafeDocument(await this.documentRepository.save(document));
  }

  async getWhatsAppPublicStatus() {
    const configuration = await this.configurationRepository.findOne({
      where: { id: 'default' },
    });
    return {
      enabled:
        (configuration?.whatsappEnabled ??
          this.configService.get<string>('WHATSAPP_ENABLED') === 'true') &&
        Boolean(
          this.configService.get<string>('WHATSAPP_PHONE_NUMBER_ID')?.trim() &&
            this.configService.get<string>('WHATSAPP_ACCESS_TOKEN')?.trim(),
        ),
    };
  }

  private async requireDocument(id: string) {
    const document = await this.documentRepository.findOne({ where: { id } });
    if (!document) throw new NotFoundException('Knowledge document not found');
    return document;
  }

  private validateFile(file: UploadedKnowledgeFile): keyof typeof FILE_RULES {
    const extension = file.originalname.slice(file.originalname.lastIndexOf('.')).toLowerCase();
    const allowedMimeTypes =
      FILE_RULES[extension as keyof typeof FILE_RULES] as readonly string[] | undefined;
    if (!allowedMimeTypes || !allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('Unsupported knowledge document type');
    }
    if (file.size !== file.buffer.length || file.size <= 0 || file.size > MAX_FILE_SIZE) {
      throw new BadRequestException('Knowledge documents must be between 1 byte and 10 MB');
    }
    const signatureIsValid =
      (extension === '.pdf' && file.buffer.toString('latin1', 0, 5) === '%PDF-') ||
      (extension === '.docx' &&
        file.buffer.length >= 4 &&
        file.buffer[0] === 0x50 &&
        file.buffer[1] === 0x4b) ||
      ((extension === '.txt' || extension === '.md') &&
        this.isValidUtf8(file.buffer));
    if (!signatureIsValid) {
      throw new BadRequestException('Document content does not match its file type');
    }
    return extension as keyof typeof FILE_RULES;
  }

  private async extractText(mimeType: string, buffer: Buffer) {
    if (mimeType === 'application/pdf') {
      const result = await pdfParse(buffer);
      return result.text;
    }
    if (
      mimeType ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      const result = await mammoth.extractRawText({ buffer });
      return result.value;
    }
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  }

  private cleanText(value: string) {
    return value
      .replace(/\u0000/g, '')
      .replace(/\r\n?/g, '\n')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  private createChunks(document: AiKnowledgeDocumentEntity, text: string) {
    const chunkSize = Number(
      this.configService.get<string>('AI_RAG_CHUNK_SIZE') ?? 1200,
    );
    const overlap = Number(
      this.configService.get<string>('AI_RAG_CHUNK_OVERLAP') ?? 150,
    );
    if (
      !Number.isInteger(chunkSize) ||
      !Number.isInteger(overlap) ||
      chunkSize < 100 ||
      overlap < 0 ||
      overlap >= chunkSize
    ) {
      throw new ServiceUnavailableException('Invalid AI chunking configuration');
    }
    const chunks: AiKnowledgeChunkEntity[] = [];
    for (let start = 0, chunkIndex = 0; start < text.length; chunkIndex += 1) {
      const end = Math.min(start + chunkSize, text.length);
      chunks.push(
        this.chunkRepository.create({
          documentId: document.id,
          chunkContent: text.slice(start, end),
          chunkIndex,
          language: document.language,
          metadata: { title: document.title, category: document.category },
          embedding: null,
        }),
      );
      if (end === text.length) break;
      start = end - overlap;
    }
    return chunks;
  }

  private isValidUtf8(buffer: Buffer) {
    try {
      new TextDecoder('utf-8', { fatal: true }).decode(buffer);
      return true;
    } catch {
      return false;
    }
  }

  private getStorageDirectory() {
    const uploadsDirectory = resolve(
      this.configService.get<string>('UPLOADS_DIR', 'uploads'),
    );
    const configuredDirectory = this.configService
      .get<string>('AI_KNOWLEDGE_UPLOADS_DIR')
      ?.trim();
    const storageDirectory = resolve(
      configuredDirectory ||
        resolve(uploadsDirectory, '..', 'ai-knowledge-storage'),
    );
    const relativePath = relative(uploadsDirectory, storageDirectory);
    if (
      relativePath === '' ||
      (!relativePath.startsWith('..') && !isAbsolute(relativePath))
    ) {
      throw new Error(
        'AI_KNOWLEDGE_UPLOADS_DIR must be outside the publicly served UPLOADS_DIR',
      );
    }
    return storageDirectory;
  }

  private getStoredFilePath(fileName: string) {
    if (!/^[0-9a-f-]{36}\.(pdf|docx|txt|md)$/i.test(fileName)) {
      throw new BadRequestException('Invalid stored knowledge document name');
    }
    return resolve(this.getStorageDirectory(), fileName);
  }

  private toSafeDocument(document: AiKnowledgeDocumentEntity) {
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
}
