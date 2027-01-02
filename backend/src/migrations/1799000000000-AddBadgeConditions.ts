import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBadgeConditions1799000000000 implements MigrationInterface {
  name = 'AddBadgeConditions1799000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "badges" ADD COLUMN IF NOT EXISTS "conditions" jsonb`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "badges" DROP COLUMN IF EXISTS "conditions"`,
    );
  }
}
