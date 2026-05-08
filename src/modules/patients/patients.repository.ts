import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  EntityManager,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';
import { Patient } from './entities/patient.entity';
import { QueryPatientsDto } from './dto/query-patients.dto';

@Injectable()
export class PatientsRepository {
  constructor(
    @InjectRepository(Patient)
    private readonly repo: Repository<Patient>,
  ) {}

  /**
   * Reserva correlativo PAC-XXX usando secuencia PostgreSQL (concurrencia segura).
   */
  async reserveNextNumeroExpediente(manager: EntityManager): Promise<string> {
    const rows = (await manager.query(
      `SELECT nextval('pacientes_numero_seq') AS n`,
    )) as Array<{ n: string | number }>;
    const n = Number(rows[0].n);
    return `PAC-${String(n).padStart(3, '0')}`;
  }

  create(partial: Partial<Patient>): Patient {
    return this.repo.create(partial);
  }

  save(entity: Patient, manager?: EntityManager): Promise<Patient> {
    const m = manager ?? this.repo.manager;
    return m.save(entity);
  }

  async findById(
    idPaciente: number,
    options: { withDeleted?: boolean } = {},
  ): Promise<Patient | null> {
    return this.repo.findOne({
      where: { idPaciente },
      relations: { usuario: true },
      withDeleted: options.withDeleted === true,
    });
  }

  async findByUsuarioId(idUsuario: number): Promise<Patient | null> {
    return this.repo.findOne({
      where: { usuario: { idUsuario } },
      relations: { usuario: true },
    });
  }

  /**
   * Duplicado lógico: mismo nombre + apellido + fecha de nacimiento (activos),
   * o mismo teléfono cuando está informado (activos).
   */
  async findDuplicateCandidates(
    nombre: string,
    apellido: string,
    fechaNacimiento: string,
    telefono: string | null | undefined,
    excludeId?: number,
  ): Promise<Patient | null> {
    const qb = this.repo
      .createQueryBuilder('p')
      .where('p.deletedAt IS NULL')
      .andWhere('LOWER(TRIM(p.nombre)) = LOWER(TRIM(:nombre))', {
        nombre,
      })
      .andWhere('LOWER(TRIM(p.apellido)) = LOWER(TRIM(:apellido))', {
        apellido,
      })
      .andWhere('p.fechaNacimiento = :fn', { fn: fechaNacimiento });
    if (excludeId != null) {
      qb.andWhere('p.idPaciente != :excludeId', { excludeId });
    }
    const byIdentity = await qb.getOne();
    if (byIdentity) {
      return byIdentity;
    }
    if (telefono != null && String(telefono).trim() !== '') {
      const q2 = this.repo
        .createQueryBuilder('p')
        .where('p.deletedAt IS NULL')
        .andWhere('p.telefono = :tel', { tel: telefono.trim() });
      if (excludeId != null) {
        q2.andWhere('p.idPaciente != :excludeId', { excludeId });
      }
      return q2.getOne();
    }
    return null;
  }

  async isUsuarioLinkedElsewhere(
    idUsuario: number,
    excludePatientId?: number,
  ): Promise<boolean> {
    const qb = this.repo
      .createQueryBuilder('p')
      .where('p.deletedAt IS NULL')
      .andWhere('p.idUsuario = :idUsuario', { idUsuario });
    if (excludePatientId != null) {
      qb.andWhere('p.idPaciente != :excludePatientId', { excludePatientId });
    }
    return (await qb.getCount()) > 0;
  }

  /**
   * Criterios compartidos entre conteo (sin join) y página de resultados.
   */
  private applyListFilters(
    qb: SelectQueryBuilder<Patient>,
    dto: QueryPatientsDto,
    withDeleted: boolean,
  ): void {
    if (!withDeleted) {
      qb.andWhere('p.deletedAt IS NULL');
    }

    if (dto.q?.trim()) {
      const term = `%${dto.q.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(p.nombre) LIKE :term OR LOWER(p.apellido) LIKE :term)',
        { term },
      );
    }
    if (dto.nombre?.trim()) {
      qb.andWhere('LOWER(p.nombre) LIKE LOWER(:nombre)', {
        nombre: `%${dto.nombre.trim()}%`,
      });
    }
    if (dto.apellido?.trim()) {
      qb.andWhere('LOWER(p.apellido) LIKE LOWER(:apellido)', {
        apellido: `%${dto.apellido.trim()}%`,
      });
    }
    if (dto.telefono?.trim()) {
      qb.andWhere('p.telefono ILIKE :tel', {
        tel: `%${dto.telefono.trim()}%`,
      });
    }
    if (dto.numeroUnico?.trim()) {
      qb.andWhere('LOWER(p.numeroUnico) = LOWER(:nu)', {
        nu: dto.numeroUnico.trim(),
      });
    }
  }

  async findPaginated(
    dto: QueryPatientsDto,
    options: { withDeleted: boolean },
  ): Promise<{ items: Patient[]; total: number }> {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 10;

    const countQb = this.repo.createQueryBuilder('p');
    this.applyListFilters(countQb, dto, options.withDeleted);
    const total = await countQb.getCount();

    const dataQb = this.repo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.usuario', 'usuario');
    this.applyListFilters(dataQb, dto, options.withDeleted);
    dataQb
      .orderBy('p.idPaciente', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const items = await dataQb.getMany();

    return { items, total };
  }

  async softRemove(patient: Patient, manager?: EntityManager): Promise<void> {
    const m = manager ?? this.repo.manager;
    patient.usuario = null;
    await m.save(patient);
    await m.softRemove(patient);
  }
}
