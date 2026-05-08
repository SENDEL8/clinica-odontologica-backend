import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePacientesTable1736283000000 implements MigrationInterface {
  name = 'CreatePacientesTable1736283000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE SEQUENCE IF NOT EXISTS pacientes_numero_seq START WITH 1 INCREMENT BY 1`,
    );
    await queryRunner.query(`
      CREATE TABLE "pacientes" (
        "id_paciente" SERIAL PRIMARY KEY,
        "id_usuario" INTEGER UNIQUE,
        "numero_unico" VARCHAR(20) NOT NULL UNIQUE,
        "nombre" VARCHAR(100) NOT NULL,
        "apellido" VARCHAR(100) NOT NULL,
        "telefono" VARCHAR(20),
        "fecha_nacimiento" DATE NOT NULL,
        "direccion" VARCHAR(255),
        "fecha_registro" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMPTZ,
        CONSTRAINT "fk_pacientes_usuario" FOREIGN KEY ("id_usuario") REFERENCES "usuarios"("id_usuario") ON DELETE SET NULL
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "idx_pacientes_nombre_apellido" ON "pacientes" ("nombre", "apellido") WHERE "deleted_at" IS NULL`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_pacientes_telefono" ON "pacientes" ("telefono") WHERE "deleted_at" IS NULL AND "telefono" IS NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "pacientes"`);
    await queryRunner.query(`DROP SEQUENCE IF EXISTS pacientes_numero_seq`);
  }
}
