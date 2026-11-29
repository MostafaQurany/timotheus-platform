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
Object.defineProperty(exports, "__esModule", { value: true });
exports.HomeService = void 0;
const common_1 = require("@nestjs/common");
const programs_service_1 = require("../../programs/services/programs.service");
const lighthouse_service_1 = require("../../lighthouse/services/lighthouse.service");
let HomeService = class HomeService {
    constructor(programsService, lighthouseService) {
        this.programsService = programsService;
        this.lighthouseService = lighthouseService;
    }
    async getHomeDashboardData(lang = 'en') {
        const featuredPrograms = await this.programsService.getFeaturedPrograms();
        const lighthouseLinks = await this.lighthouseService.findPublishedForHome();
        return {
            success: true,
            data: {
                academyInfo: {
                    name: 'Timotheus Mission Academy',
                    tagline: 'Your journey to become a servant in the spirit of Timothy',
                    description: 'Timotheus Mission Academy (TMA) is an educational, training, and mission platform that prepares, equips, and empowers servants and leaders of churches in Europe on the foundation of scripture for effective impact in church and society.',
                    pillars: [
                        { code: 'T', title: 'Training', subtitle: 'Lehre / التعليم' },
                        { code: 'A', title: 'Activation', subtitle: 'Training / التدريب' },
                        { code: 'S', title: 'Sending', subtitle: 'Mission / الإرسال' },
                    ],
                },
                featuredVideo: {
                    title: "Discover the Academy's Mission",
                    subtitle: 'From the Academy',
                    sourceText: 'Watch the video on Facebook',
                    videoUrl: 'https://www.facebook.com/timotheusmission',
                    thumbnailUrl: 'assets/images/academy_video_thumb.jpg',
                },
                programs: featuredPrograms,
                languageSchoolBanner: {
                    title: 'Language School',
                    subtitle: 'Biblical Languages • Greek & Hebrew',
                    imageUrl: 'assets/images/language_school_banner.jpg',
                    route: '/programs/language-school',
                },
                lighthouse: {
                    title: 'Lighthouse Arabische Mission',
                    subtitle: 'A base for reaching the church, connection links and related services',
                    actionText: 'Discover Links',
                    imageUrl: 'assets/images/lighthouse_scenic.jpg',
                    links: lighthouseLinks,
                },
                aiAssistant: {
                    title: 'AI Assistant',
                    description: 'Ask and interact with the AI Assistant easily',
                    route: '/chat',
                },
                eventsCoverage: {
                    title: 'Events & Event Coverage',
                    description: 'Follow Academy news, events, and highlights',
                    route: '/events',
                },
                prayer: {
                    title: 'Prayer',
                    options: ['Prayer Schedule', 'Prayer Group', 'Prayer Meeting'],
                    route: '/prayer',
                },
                bible: {
                    title: 'Holy Bible',
                    route: '/bible',
                },
            },
        };
    }
};
exports.HomeService = HomeService;
exports.HomeService = HomeService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [programs_service_1.ProgramsService,
        lighthouse_service_1.LighthouseService])
], HomeService);
//# sourceMappingURL=home.service.js.map