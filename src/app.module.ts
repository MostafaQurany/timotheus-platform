import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthenticationModule } from './modules/authentication/authentication.module';
import { AdminModule } from './modules/admin/admin.module';
import { ProgramsModule } from './modules/programs/programs.module';
import { HomeModule } from './modules/home/home.module';
import { UserEntity } from './modules/users/entities/user.entity';
import { SessionEntity } from './modules/users/entities/session.entity';
import { PasswordResetTokenEntity } from './modules/users/entities/password-reset-token.entity';
import { ProgramEntity } from './modules/programs/entities/program.entity';
import { LighthouseModule } from './modules/lighthouse/lighthouse.module';
import { LighthouseLinkEntity } from './modules/lighthouse/entities/lighthouse-link.entity';
import { EventsModule } from './modules/events/events.module';
import { EventEntity } from './modules/events/entities/event.entity';
import { EventCoverageEntity } from './modules/events/entities/event-coverage.entity';
import { EventCoverageMediaEntity } from './modules/events/entities/event-coverage-media.entity';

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
          SessionEntity,
          PasswordResetTokenEntity,
          ProgramEntity,
          LighthouseLinkEntity,
          EventEntity,
          EventCoverageEntity,
          EventCoverageMediaEntity,
        ],
        synchronize: config.get<string>('NODE_ENV') === 'development',
        ssl: config.get<string>('DB_SSL') === 'true' ? { rejectUnauthorized: false } : false,
      }),
    }),
    AuthenticationModule,
    AdminModule,
    ProgramsModule,
    HomeModule,
    LighthouseModule,
    EventsModule,
  ],
})
export class AppModule {}
