import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProgramEntity } from './entities/program.entity';
import { ProgramsService } from './services/programs.service';

@Module({
  imports: [TypeOrmModule.forFeature([ProgramEntity])],
  providers: [ProgramsService],
  exports: [ProgramsService],
})
export class ProgramsModule {}
