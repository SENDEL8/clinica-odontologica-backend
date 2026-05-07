import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) {}

  findByNombreWithRole(nombre: string): Promise<User | null> {
    return this.repo.findOne({
      where: { nombre: nombre.toLowerCase().trim() },
      relations: { role: true },
    });
  }

  findActiveByIdWithRole(idUsuario: number): Promise<User | null> {
    return this.repo.findOne({
      where: { idUsuario, estado: true },
      relations: { role: true },
    });
  }

  findByIdWithRole(idUsuario: number): Promise<User | null> {
    return this.repo.findOne({
      where: { idUsuario },
      relations: { role: true },
    });
  }

  findAllWithRole(): Promise<User[]> {
    return this.repo.find({
      relations: { role: true },
      order: { idUsuario: 'ASC' },
    });
  }

  save(user: User): Promise<User> {
    return this.repo.save(user);
  }

  async nombreExists(nombre: string, excludeUserId?: number): Promise<boolean> {
    const qb = this.repo
      .createQueryBuilder('u')
      .where('LOWER(u.nombre) = LOWER(:nombre)', { nombre: nombre.trim() });
    if (excludeUserId != null) {
      qb.andWhere('u.idUsuario != :excludeUserId', { excludeUserId });
    }
    const count = await qb.getCount();
    return count > 0;
  }
}
