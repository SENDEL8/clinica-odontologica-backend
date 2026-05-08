import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Role } from '../../roles/entities/role.entity';
import { Patient } from '../../patients/entities/patient.entity';

@Entity({ name: 'usuarios' })
export class User {
  @PrimaryGeneratedColumn({ name: 'id_usuario' })
  idUsuario: number;

  @Column({ name: 'id_rol' })
  idRol: number;

  @ManyToOne(() => Role, (role) => role.users, { eager: false })
  @JoinColumn({ name: 'id_rol' })
  role: Role;

  /** Identificador único de inicio de sesión (antes `email`). */
  @Column({ name: 'nombre', type: 'varchar', length: 150, unique: true })
  nombre: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 255 })
  passwordHash: string;

  /** Soft-disable operativo: credenciales bloqueadas sin borrar historial. */
  @Column({ name: 'estado', type: 'boolean', default: true })
  estado: boolean;

  /** Opcional: un usuario con rol paciente puede tener una ficha vinculada. */
  @OneToOne(() => Patient, (patient) => patient.usuario)
  patientProfile: Patient | null;
}
