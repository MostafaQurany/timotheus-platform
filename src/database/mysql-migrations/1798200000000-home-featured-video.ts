import { MigrationInterface, QueryRunner } from 'typeorm';

/** The promo video on the app's home screen: one row, edited from the application dashboard. */
export class HomeFeaturedVideo1798200000000 implements MigrationInterface {
  transaction = false;

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`home_featured_video\` (
        id varchar(36) PRIMARY KEY, title JSON NOT NULL, subtitle JSON NOT NULL, source_text JSON NOT NULL,
        video_url longtext, thumbnail_url longtext, academy_link_url longtext, is_enabled boolean NOT NULL DEFAULT true,
        updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(
      `INSERT INTO home_featured_video(id,title,subtitle,source_text) VALUES ('academy-promo',?,?,?) ON DUPLICATE KEY UPDATE id=id`,
      [
        { en: "Discover the Academy's Mission", ar: 'اكتشف رسالة الأكاديمية', de: 'Entdecken Sie die Mission der Akademie' },
        { en: 'From the Academy', ar: 'من الأكاديمية', de: 'Aus der Akademie' },
        { en: 'Watch the video', ar: 'شاهد الفيديو', de: 'Video ansehen' },
      ].map((text) => JSON.stringify(text)),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS `home_featured_video`');
  }
}
