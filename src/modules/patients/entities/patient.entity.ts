import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  RelationId,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

/**
 * Expediente clínico-administrativo del paciente.
 * `numero_unico` es inmutable (PAC-XXX desde secuencia PostgreSQL).
 */
@Entity({ name: 'pacientes' })
export class Patient {
  @PrimaryGeneratedColumn({ name: 'id_paciente' })
  idPaciente: number;

  @OneToOne(() => User, (user) => user.patientProfile, {
    nullable: true,
    eager: false,
  })
  @JoinColumn({ name: 'id_usuario' })
  usuario: User | null;

  /** Expuesto para reglas CASL y validaciones sin cargar siempre la relación. */
  @RelationId((p: Patient) => p.usuario)
  idUsuario: number | null;

  @Column({ name: 'numero_unico', type: 'varchar', length: 20, unique: true })
  numeroUnico: string;

  @Column({ name: 'nombre', type: 'varchar', length: 100 })
  nombre: string;

  @Column({ name: 'apellido', type: 'varchar', length: 100 })
  apellido: string;

  @Column({ name: 'telefono', type: 'varchar', length: 20, nullable: true })
  telefono: string | null;

  @Column({ name: 'fecha_nacimiento', type: 'date' })
  fechaNacimiento: string;

  @Column({ name: 'direccion', type: 'varchar', length: 255, nullable: true })
  direccion: string | null;

  @Column({
    name: 'fecha_registro',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fechaRegistro: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt: Date | null;
}
