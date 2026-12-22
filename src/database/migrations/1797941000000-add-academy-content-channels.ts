import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAcademyContentChannels1797941000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE events ADD COLUMN IF NOT EXISTS visible_on_website boolean NOT NULL DEFAULT true;
      ALTER TABLE events ADD COLUMN IF NOT EXISTS visible_on_mobile boolean NOT NULL DEFAULT true;
      ALTER TABLE programs ADD COLUMN IF NOT EXISTS visible_on_website boolean NOT NULL DEFAULT true;
      ALTER TABLE programs ADD COLUMN IF NOT EXISTS visible_on_mobile boolean NOT NULL DEFAULT true;
      INSERT INTO programs(type,title,description,"coverImageUrl") VALUES
      ('open_heavens','{"en":"Open Heavens","ar":"السماوات المفتوحة","de":"Offener Himmel"}','{"en":"Daily prayer, scripture study and spiritual rhythm.","ar":"صلاة يومية، دراسة كلمة الله، وإيقاع روحي متجدد.","de":"Tägliches Gebet, Schriftstudium und geistlicher Rhythmus."}','assets/images/open_heavens.jpg'),
      ('language_school','{"en":"Language School","ar":"مدرسة اللغات","de":"Sprachschule"}','{"en":"Biblical Languages • Greek & Hebrew","ar":"اللغات الكتابية الأصلية • اليونانية والعبرية","de":"Biblische Sprachen • Griechisch & Hebräisch"}','assets/images/language_school.jpg'),
      ('built_on_the_rock','{"en":"Built on the Rock","ar":"بيت مبني على الصخر","de":"Auf dem Felsen gebaut"}','{"en":"Foundations of Christian faith and sound discipleship.","ar":"أساسيات الإيمان المسيحي والتلمذة الراسخة.","de":"Grundlagen des christlichen Glaubens und Jüngerschaft."}','assets/images/built_on_rock.jpg')
      ON CONFLICT (type) DO NOTHING;
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE events DROP COLUMN IF EXISTS visible_on_website, DROP COLUMN IF EXISTS visible_on_mobile;
      ALTER TABLE programs DROP COLUMN IF EXISTS visible_on_website, DROP COLUMN IF EXISTS visible_on_mobile;`);
  }
}
