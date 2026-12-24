import { MigrationInterface, QueryRunner } from 'typeorm';

/** Course covers and dates, and the notifications shown inside the mobile app. */
export class CoursesAndNotifications1798300000000 implements MigrationInterface {
  transaction = false;

  async up(queryRunner: QueryRunner): Promise<void> {
    // Courses from before this migration keep empty dates: their real ones were never recorded.
    for (const [column, type] of [
      ['cover_image', 'longtext NULL'],
      ['created_at', 'datetime(6) NULL'],
      ['updated_at', 'datetime(6) NULL'],
    ]) {
      if (!(await queryRunner.hasColumn('academy_courses', column))) {
        await queryRunner.query(`ALTER TABLE academy_courses ADD COLUMN ${column} ${type}`);
      }
    }
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS app_notifications (
        id varchar(36) PRIMARY KEY, title JSON NOT NULL, body JSON NOT NULL, category varchar(32) NOT NULL DEFAULT 'general',
        created_by varchar(36), created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), sent_at datetime(6),
        KEY app_notifications_sent_idx (sent_at),
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS app_notification_reads (
        notification_id varchar(36) NOT NULL, user_id varchar(36) NOT NULL,
        read_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), PRIMARY KEY (notification_id, user_id),
        FOREIGN KEY (notification_id) REFERENCES app_notifications(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS app_notification_reads');
    await queryRunner.query('DROP TABLE IF EXISTS app_notifications');
    for (const column of ['cover_image', 'created_at', 'updated_at']) {
      if (await queryRunner.hasColumn('academy_courses', column)) {
        await queryRunner.query(`ALTER TABLE academy_courses DROP COLUMN ${column}`);
      }
    }
  }
}
