import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserConstraints1755561600000 implements MigrationInterface {
  name = 'AddUserConstraints1755561600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "user" SET email = lower(email)
    `);
    await queryRunner.query(`
      ALTER TABLE "user"
      ADD CONSTRAINT "CHK_user_email_lowercase" CHECK (email = lower(email))
    `);
    await queryRunner.query(`
      ALTER TABLE "user"
      ADD CONSTRAINT "CHK_user_role" CHECK (role IN ('user', 'admin'))
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "CHK_user_role"`);
    await queryRunner.query(`ALTER TABLE "user" DROP CONSTRAINT "CHK_user_email_lowercase"`);
  }
}
