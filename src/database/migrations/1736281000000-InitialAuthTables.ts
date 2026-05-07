import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialAuthTables1736281000000 implements MigrationInterface {
  name = 'InitialAuthTables1736281000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "roles" (
        "id_rol" SERIAL PRIMARY KEY,
        "nombre_rol" VARCHAR(50) NOT NULL UNIQUE,
        "descripcion" VARCHAR(255)
      );
    `);
    await queryRunner.query(`
      CREATE TABLE "usuarios" (
        "id_usuario" SERIAL PRIMARY KEY,
        "id_rol" INTEGER NOT NULL,
        "email" VARCHAR(150) NOT NULL UNIQUE,
        "password_hash" VARCHAR(255) NOT NULL,
        "estado" BOOLEAN NOT NULL DEFAULT TRUE,
        CONSTRAINT "fk_usuarios_rol" FOREIGN KEY ("id_rol") REFERENCES "roles"("id_rol")
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "usuarios"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "roles"`);
  }
}
