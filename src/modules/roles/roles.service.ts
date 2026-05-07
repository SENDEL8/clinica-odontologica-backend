import { Injectable } from '@nestjs/common';
import { RolesRepository } from './roles.repository';
import { Role } from './entities/role.entity';

@Injectable()
export class RolesService {
  constructor(private readonly rolesRepository: RolesRepository) {}

  findAll(): Promise<Role[]> {
    return this.rolesRepository.findAll();
  }
}
