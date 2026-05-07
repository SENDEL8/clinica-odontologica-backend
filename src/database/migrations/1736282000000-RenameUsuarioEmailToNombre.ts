import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * El inicio de sesión usa el campo `nombre` (único) en lugar de `email`.
 */
export class RenameUsuarioEmailToNombre1736282000000
  implements MigrationInterface
{
  name = 'RenameUsuarioEmailToNombre1736282000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "usuarios" RENAME COLUMN "email" TO "nombre"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "usuarios" RENAME COLUMN "nombre" TO "email"`,
    );
  }
}
