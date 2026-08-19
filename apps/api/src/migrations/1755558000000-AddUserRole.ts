import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserRole1755558000000 implements MigrationInterface {
  name = 'AddUserRole1755558000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "user"
      ADD "role" character varying(16) NOT NULL DEFAULT 'user'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "role"`);
  }
}
