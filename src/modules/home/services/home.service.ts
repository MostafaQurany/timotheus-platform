import { Injectable } from '@nestjs/common';
import { ProgramsService } from '../../programs/services/programs.service';
import { LighthouseService } from '../../lighthouse/services/lighthouse.service';

@Injectable()
export class HomeService {
  constructor(
    private readonly programsService: ProgramsService,
    private readonly lighthouseService: LighthouseService,
  ) {}

  async getHomeDashboardData(lang: string = 'en') {
    const featuredPrograms = await this.programsService.getFeaturedPrograms();
    const lighthouseLinks = await this.lighthouseService.findPublishedForHome();

    return {
      success: true,
      data: {
        academyInfo: {
          name: 'Timotheus Mission Academy',
          tagline: 'Your journey to become a servant in the spirit of Timothy',
          description:
            'Timotheus Mission Academy (TMA) is an educational, training, and mission platform that prepares, equips, and empowers servants and leaders of churches in Europe on the foundation of scripture for effective impact in church and society.',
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
          subtitle:
            'A base for reaching the church, connection links and related services',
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
}
