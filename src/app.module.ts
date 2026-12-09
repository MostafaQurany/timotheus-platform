import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthenticationModule } from './modules/authentication/authentication.module';
import { AdminModule } from './modules/admin/admin.module';
import { ProgramsModule } from './modules/programs/programs.module';
import { HomeModule } from './modules/home/home.module';
import { UserEntity } from './modules/users/entities/user.entity';
import { UserPreferencesEntity } from './modules/users/entities/user-preferences.entity';
import { SessionEntity } from './modules/users/entities/session.entity';
import { PasswordResetTokenEntity } from './modules/users/entities/password-reset-token.entity';
import { ProgramEntity } from './modules/programs/entities/program.entity';
import { LighthouseModule } from './modules/lighthouse/lighthouse.module';
import { LighthouseLinkEntity } from './modules/lighthouse/entities/lighthouse-link.entity';
import { EventsModule } from './modules/events/events.module';
import { EventEntity } from './modules/events/entities/event.entity';
import { EventCoverageEntity } from './modules/events/entities/event-coverage.entity';
import { EventCoverageMediaEntity } from './modules/events/entities/event-coverage-media.entity';
import { AiAssistantModule } from './modules/ai-assistant/ai-assistant.module';
import { AiConfigurationEntity } from './modules/ai-assistant/entities/ai-configuration.entity';
import { AiConversationEntity } from './modules/ai-assistant/entities/ai-conversation.entity';
import { AiMessageEntity } from './modules/ai-assistant/entities/ai-message.entity';
import { AiUsageLogEntity } from './modules/ai-assistant/entities/ai-usage-log.entity';
import { AiKnowledgeDocumentEntity } from './modules/ai-assistant/entities/ai-knowledge-document.entity';
import { AiKnowledgeChunkEntity } from './modules/ai-assistant/entities/ai-knowledge-chunk.entity';
import { AiPromptVersionEntity } from './modules/ai-assistant/entities/ai-prompt-version.entity';
import { AiWhatsappContactEntity } from './modules/ai-assistant/entities/ai-whatsapp-contact.entity';
import { AiWebhookEventEntity } from './modules/ai-assistant/entities/ai-webhook-event.entity';
import { OpenHeavensModule } from './modules/open-heavens/open-heavens.module';
import { UsersModule } from './modules/users/users.module';
import { BibleModule } from './modules/bible/bible.module';
import { BibleTranslationEntity } from './modules/bible/entities/bible-translation.entity';
import { BibleSyncLogEntity } from './modules/bible/entities/bible-sync-log.entity';
import { BibleBookEntity } from './modules/bible/entities/bible-book.entity';
import { BibleChapterEntity } from './modules/bible/entities/bible-chapter.entity';
import {
  PrayerGroupEntity,
  PrayerMeetingEntity,
  PrayerScheduleEntity,
} from './modules/open-heavens/entities/open-heavens.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get<string>('DB_USERNAME', 'postgres'),
        password: config.get<string>('DB_PASSWORD', 'postgres'),
        database: config.get<string>('DB_NAME', 'timotheus_db'),
        entities: [
          UserEntity,
          UserPreferencesEntity,
          SessionEntity,
          PasswordResetTokenEntity,
          ProgramEntity,
          LighthouseLinkEntity,
          EventEntity,
          EventCoverageEntity,
          EventCoverageMediaEntity,
          AiConfigurationEntity,
          AiConversationEntity,
          AiMessageEntity,
          AiUsageLogEntity,
          AiKnowledgeDocumentEntity,
          AiKnowledgeChunkEntity,
          AiPromptVersionEntity,
          AiWhatsappContactEntity,
          AiWebhookEventEntity,
          PrayerScheduleEntity,
          PrayerGroupEntity,
          PrayerMeetingEntity,
          BibleTranslationEntity,
          BibleSyncLogEntity,
          BibleBookEntity,
          BibleChapterEntity,
        ],
        synchronize: false,
        ssl: config.get<string>('DB_SSL') === 'true' ? { rejectUnauthorized: false } : false,
      }),
    }),
    AuthenticationModule,
    AdminModule,
    ProgramsModule,
    HomeModule,
    LighthouseModule,
    EventsModule,
    AiAssistantModule,
    OpenHeavensModule,
    UsersModule,
    BibleModule,
  ],
})
export class AppModule {}
