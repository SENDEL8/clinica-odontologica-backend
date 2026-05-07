import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity';

@Injectable()
export class RolesRepository {
  constructor(
    @InjectRepository(Role)
    private readonly repo: Repository<Role>,
  ) {}

  findAll(): Promise<Role[]> {
    return this.repo.find({ order: { nombreRol: 'ASC' } });
  }

  findByName(nombreRol: string): Promise<Role | null> {
    return this.repo.findOne({ where: { nombreRol } });
  }

  findById(idRol: number): Promise<Role | null> {
    return this.repo.findOne({ where: { idRol } });
  }

  save(role: Role): Promise<Role> {
    return this.repo.save(role);
  }
}
