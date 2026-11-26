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
    return [
      {
        id: 'prog_open_heavens',
        type: ProgramType.OPEN_HEAVENS,
        title: {
          en: 'Open Heavens',
          ar: 'السماوات المفتوحة',
          de: 'Offener Himmel',
        },
        description: {
          en: 'Daily prayer, scripture study and spiritual rhythm.',
          ar: 'صلاة يومية، دراسة كلمة الله، وإيقاع روحي متجدد.',
          de: 'Tägliches Gebet, Schriftstudium und geistlicher Rhythmus.',
        },
        coverImageUrl: 'assets/images/open_heavens.jpg',
        actionRoute: '/programs/open-heavens',
      },
      {
        id: 'prog_language_school',
        type: ProgramType.LANGUAGE_SCHOOL,
        title: {
          en: 'Language School',
          ar: 'مدرسة اللغات',
          de: 'Sprachschule',
        },
        description: {
          en: 'Biblical Languages • Greek & Hebrew',
          ar: 'اللغات الكتابية الأصلية • اليونانية والعبرية',
          de: 'Biblische Sprachen • Griechisch & Hebräisch',
        },
        coverImageUrl: 'assets/images/language_school.jpg',
        actionRoute: '/programs/language-school',
      },
      {
        id: 'prog_built_on_rock',
        type: ProgramType.BUILT_ON_THE_ROCK,
        title: {
          en: 'Built on the Rock',
          ar: 'بيت مبني على الصخر',
          de: 'Auf dem Felsen gebaut',
        },
        description: {
          en: 'Foundations of Christian faith and sound discipleship.',
          ar: 'أساسيات الإيمان المسيحي والتلمذة الراسخة.',
          de: 'Grundlagen des christlichen Glaubens und Jüngerschaft.',
        },
        coverImageUrl: 'assets/images/built_on_rock.jpg',
        actionRoute: '/programs/built-on-rock',
      },
    ];
  }
}
