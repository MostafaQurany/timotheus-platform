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
exports.ProgramsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const program_entity_1 = require("../entities/program.entity");
let ProgramsService = class ProgramsService {
    constructor(programRepo) {
        this.programRepo = programRepo;
    }
    async getAllPrograms() {
        return this.programRepo.find({ where: { isActive: true } });
    }
    async getFeaturedPrograms() {
        return [
            {
                id: 'prog_open_heavens',
                type: program_entity_1.ProgramType.OPEN_HEAVENS,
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
                type: program_entity_1.ProgramType.LANGUAGE_SCHOOL,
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
                type: program_entity_1.ProgramType.BUILT_ON_THE_ROCK,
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
};
exports.ProgramsService = ProgramsService;
exports.ProgramsService = ProgramsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(program_entity_1.ProgramEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ProgramsService);
//# sourceMappingURL=programs.service.js.map