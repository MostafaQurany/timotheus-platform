import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthenticationModule } from './modules/authentication/authentication.module';
import { ProgramsModule } from './modules/programs/programs.module';
import { HomeModule } from './modules/home/home.module';
import { UserEntity } from './modules/users/entities/user.entity';
import { SessionEntity } from './modules/users/entities/session.entity';
import { PasswordResetTokenEntity } from './modules/users/entities/password-reset-token.entity';
import { ProgramEntity } from './modules/programs/entities/program.entity';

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
        ],
        synchronize: config.get<string>('NODE_ENV') === 'development',
        ssl: config.get<string>('DB_SSL') === 'true' ? { rejectUnauthorized: false } : false,
      }),
    }),
    AuthenticationModule,
    ProgramsModule,
    HomeModule,
  ],
})
export class AppModule {}
