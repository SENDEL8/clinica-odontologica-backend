import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { AppRole } from '../../app.roles';
import { User } from '../users/entities/user.entity';
import { UsersRepository } from '../users/users.repository';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { QueryPatientsDto } from './dto/query-patients.dto';
import { Patient } from './entities/patient.entity';
import { PatientsRepository } from './patients.repository';

export type PatientPublicView = {
  idPaciente: number;
  idUsuario: number | null;
  numeroUnico: string;
  nombre: string;
  apellido: string;
  telefono: string | null;
  fechaNacimiento: string;
  direccion: string | null;
  fechaRegistro: Date;
  deletedAt: Date | null;
};

@Injectable()
export class PatientsService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly patientsRepository: PatientsRepository,
    private readonly usersRepository: UsersRepository,
  ) {}

  private toPublic(p: Patient): PatientPublicView {
    return {
      idPaciente: p.idPaciente,
      idUsuario: p.idUsuario,
      numeroUnico: p.numeroUnico,
      nombre: p.nombre,
      apellido: p.apellido,
      telefono: p.telefono,
      fechaNacimiento: p.fechaNacimiento,
      direccion: p.direccion,
      fechaRegistro: p.fechaRegistro,
      deletedAt: p.deletedAt,
    };
  }

  /**
   * Perfil del paciente autenticado (`GET /patients/me`).
   */
  async getMyPatientProfile(user: Express.User): Promise<PatientPublicView> {
    if (!user.roles.includes(AppRole.PACIENTE)) {
      throw new ForbiddenException(
        'Solo los pacientes pueden acceder a su propia ficha desde esta ruta',
      );
    }
    const row = await this.patientsRepository.findByUsuarioId(user.id);
    if (!row) {
      throw new NotFoundException('No hay ficha de paciente vinculada a esta cuenta');
    }
    return this.toPublic(row);
  }

  async findAll(
    dto: QueryPatientsDto,
    viewer: Express.User,
  ): Promise<{
    data: PatientPublicView[];
    meta: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    if (dto.includeDeleted && !viewer.roles.includes(AppRole.ADMINISTRADOR)) {
      throw new ForbiddenException(
        'Solo el administrador puede listar pacientes eliminados',
      );
    }

    const withDeleted =
      dto.includeDeleted === true &&
      viewer.roles.includes(AppRole.ADMINISTRADOR);

    const page = dto.page ?? 1;
    const limit = dto.limit ?? 10;

    const { items, total } = await this.patientsRepository.findPaginated(dto, {
      withDeleted,
    });

    return {
      data: items.map((p) => this.toPublic(p)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 0,
      },
    };
  }

  async findOne(idPaciente: number): Promise<PatientPublicView> {
    const p = await this.patientsRepository.findById(idPaciente);
    if (!p) {
      throw new NotFoundException('Paciente no encontrado');
    }
    return this.toPublic(p);
  }

  /**
   * Carga entidad para hooks CASL (lectura / actualización / baja).
   */
  async findOneEntityForAbility(idPaciente: number): Promise<Patient> {
    const p = await this.patientsRepository.findById(idPaciente);
    if (!p) {
      throw new NotFoundException('Paciente no encontrado');
    }
    return p;
  }

  async requireEntityByUsuarioId(idUsuario: number): Promise<Patient> {
    const p = await this.patientsRepository.findByUsuarioId(idUsuario);
    if (!p) {
      throw new NotFoundException('Paciente no encontrado');
    }
    return p;
  }

  async create(dto: CreatePatientDto): Promise<PatientPublicView> {
    await this.assertNoDuplicates(
      dto.nombre,
      dto.apellido,
      dto.fechaNacimiento,
      dto.telefono,
    );

    if (dto.idUsuario != null) {
      await this.assertUsuarioLinkableToPatient(dto.idUsuario);
    }

    const saved = await this.dataSource.transaction(async (manager) => {
      const numeroUnico =
        await this.patientsRepository.reserveNextNumeroExpediente(manager);

      let usuario: User | null = null;
      if (dto.idUsuario != null) {
        usuario = await manager.getRepository(User).findOne({
          where: { idUsuario: dto.idUsuario },
          relations: { role: true },
        });
        if (!usuario) {
          throw new NotFoundException('Usuario no encontrado');
        }
      }

      const patient = manager.create(Patient, {
        numeroUnico,
        nombre: dto.nombre.trim(),
        apellido: dto.apellido.trim(),
        telefono: dto.telefono?.trim() || null,
        fechaNacimiento: dto.fechaNacimiento,
        direccion: dto.direccion?.trim() || null,
        usuario: usuario ?? undefined,
      });
      return manager.save(patient);
    });

    const full = await this.patientsRepository.findById(saved.idPaciente);
    return this.toPublic(full!);
  }

  async update(
    idPaciente: number,
    dto: UpdatePatientDto,
  ): Promise<PatientPublicView> {
    const patient = await this.patientsRepository.findById(idPaciente);
    if (!patient) {
      throw new NotFoundException('Paciente no encontrado');
    }

    if (dto.idUsuario !== undefined && dto.idUsuario !== null) {
      await this.assertUsuarioLinkableToPatient(dto.idUsuario, idPaciente);
    }

    const nextNombre = dto.nombre?.trim() ?? patient.nombre;
    const nextApellido = dto.apellido?.trim() ?? patient.apellido;
    const nextFn = dto.fechaNacimiento ?? patient.fechaNacimiento;
    const nextTel =
      dto.telefono !== undefined
        ? dto.telefono?.trim() || null
        : patient.telefono;

    if (
      dto.nombre !== undefined ||
      dto.apellido !== undefined ||
      dto.fechaNacimiento !== undefined ||
      dto.telefono !== undefined
    ) {
      await this.assertNoDuplicates(
        nextNombre,
        nextApellido,
        nextFn,
        nextTel,
        idPaciente,
      );
    }

    if (dto.nombre !== undefined) {
      patient.nombre = dto.nombre.trim();
    }
    if (dto.apellido !== undefined) {
      patient.apellido = dto.apellido.trim();
    }
    if (dto.telefono !== undefined) {
      patient.telefono = dto.telefono?.trim() || null;
    }
    if (dto.fechaNacimiento !== undefined) {
      patient.fechaNacimiento = dto.fechaNacimiento;
    }
    if (dto.direccion !== undefined) {
      patient.direccion = dto.direccion?.trim() || null;
    }

    if (dto.idUsuario === null) {
      patient.usuario = null;
    } else if (dto.idUsuario !== undefined) {
      const user = await this.usersRepository.findByIdWithRole(dto.idUsuario);
      if (!user) {
        throw new NotFoundException('Usuario no encontrado');
      }
      this.assertUserIsRolePaciente(user);
      patient.usuario = user;
    }

    const saved = await this.patientsRepository.save(patient);
    const full = await this.patientsRepository.findById(saved.idPaciente);
    return this.toPublic(full!);
  }

  async softDelete(idPaciente: number): Promise<void> {
    const patient = await this.patientsRepository.findById(idPaciente);
    if (!patient) {
      throw new NotFoundException('Paciente no encontrado');
    }
    await this.patientsRepository.softRemove(patient);
  }

  private async assertNoDuplicates(
    nombre: string,
    apellido: string,
    fechaNacimiento: string,
    telefono: string | null | undefined,
    excludeId?: number,
  ): Promise<void> {
    const dup = await this.patientsRepository.findDuplicateCandidates(
      nombre,
      apellido,
      fechaNacimiento,
      telefono,
      excludeId,
    );
    if (dup) {
      throw new ConflictException(
        'Ya existe un paciente con los mismos datos identificativos o el mismo teléfono',
      );
    }
  }

  private assertUserIsRolePaciente(user: User): void {
    const rol = user.role?.nombreRol as AppRole | undefined;
    if (rol !== AppRole.PACIENTE) {
      throw new ConflictException(
        'Solo usuarios con rol paciente pueden vincularse a una ficha',
      );
    }
  }

  private async assertUsuarioLinkableToPatient(
    idUsuario: number,
    excludePatientId?: number,
  ): Promise<void> {
    const user = await this.usersRepository.findByIdWithRole(idUsuario);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    this.assertUserIsRolePaciente(user);
    const linked = await this.patientsRepository.isUsuarioLinkedElsewhere(
      idUsuario,
      excludePatientId,
    );
    if (linked) {
      throw new ConflictException('Este usuario ya está vinculado a otro paciente');
    }
  }
}
