import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProgramEntity, ProgramType } from '../entities/program.entity';

@Injectable()
export class ProgramsService {
  constructor(
    @InjectRepository(ProgramEntity)
    private readonly programRepo: Repository<ProgramEntity>,
  ) {}

  async getAllPrograms() {
    return this.programRepo.find({ where: { isActive: true } });
  }

  async getFeaturedPrograms() {
    const programs = await this.programRepo.find({
      where: { isActive: true, visibleOnMobile: true },
      order: { createdAt: 'ASC' },
    });
    return programs.map(program => ({
      ...program,
      actionRoute: '/programs/' + (program.type === ProgramType.BUILT_ON_THE_ROCK ? 'built-on-rock' : program.type.replace(/_/g, '-')),
    }));
  }
}
