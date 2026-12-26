import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { ProgramType } from '../programs/entities/program.entity';
import { TranslationDto } from './academy-learning.controller';
import { parsedJson, programSlugType, whatsappOf } from './course-marketing';

describe('course marketing', () => {
  it('reads the WhatsApp number from published content', () =>
    expect(whatsappOf({ contactInfo: { whatsappNumber: ' +49 152 34567890 ' } })).toBe('+49 152 34567890'));

  it('has no WhatsApp number when none is published', () => {
    expect(whatsappOf(null)).toBeNull();
    expect(whatsappOf('{"contactInfo":{}}')).toBeNull();
    expect(whatsappOf({ contactInfo: { whatsappNumber: '' } })).toBeNull();
  });

  it('maps program addresses to program types', () => {
    expect(programSlugType('built-on-the-rock')).toBe(ProgramType.BUILT_ON_THE_ROCK);
    expect(programSlugType('built-on-rock')).toBe(ProgramType.BUILT_ON_THE_ROCK);
    expect(programSlugType('language-school')).toBe(ProgramType.LANGUAGE_SCHOOL);
    expect(programSlugType('nope')).toBeNull();
  });

  it('accepts marketing fields and rejects too many points', async () => {
    const ok = plainToInstance(TranslationDto, { locale: 'ar', title: 'x', duration: '8 أسابيع', schedule: 'السبت', format: 'أونلاين', outcomes: ['a'], steps: ['b'] });
    expect(await validate(ok)).toHaveLength(0);
    const bad = plainToInstance(TranslationDto, { locale: 'ar', title: 'x', outcomes: Array(21).fill('a') });
    expect((await validate(bad)).length).toBeGreaterThan(0);
  });
});

describe('parsedJson', () => {
  it('reads JSON text and leaves bad text as null', () => {
    expect(parsedJson('{"en":"Intro"}')).toEqual({ en: 'Intro' });
    expect(parsedJson('not json')).toBeNull();
    expect(parsedJson({ en: 'x' })).toEqual({ en: 'x' });
  });
});
