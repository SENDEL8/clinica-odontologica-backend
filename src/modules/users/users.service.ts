import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { UsersRepository } from './users.repository';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { RolesRepository } from '../roles/roles.repository';
import { AppRole } from '../../app.roles';

const BCRYPT_ROUNDS = 12;

export type SafeUserView = {
  idUsuario: number;
  idRol: number;
  nombreRol: string;
  nombre: string;
  estado: boolean;
};

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly rolesRepository: RolesRepository,
  ) {}

  private toSafeUser(user: User): SafeUserView {
    return {
      idUsuario: user.idUsuario,
      idRol: user.idRol,
      nombreRol: user.role?.nombreRol ?? '',
      nombre: user.nombre,
      estado: user.estado,
    };
  }

  async create(dto: CreateUserDto): Promise<SafeUserView> {
    if (await this.usersRepository.nombreExists(dto.nombre)) {
      throw new ConflictException('El nombre de usuario ya está registrado');
    }

    const role = await this.rolesRepository.findById(dto.idRol);
    if (!role) {
      throw new NotFoundException('Rol no encontrado');
    }

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    const user = new User();
    user.nombre = dto.nombre.toLowerCase().trim();
    user.passwordHash = passwordHash;
    user.idRol = dto.idRol;
    user.estado = true;
    user.role = role;

    const saved = await this.usersRepository.save(user);
    saved.role = role;
    return this.toSafeUser(saved);
  }

  async findAll(): Promise<SafeUserView[]> {
    const rows = await this.usersRepository.findAllWithRole();
    return rows.map((u) => this.toSafeUser(u));
  }

  async findOne(idUsuario: number): Promise<SafeUserView> {
    const user = await this.usersRepository.findByIdWithRole(idUsuario);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return this.toSafeUser(user);
  }

  async update(
    idUsuario: number,
    dto: UpdateUserDto,
  ): Promise<SafeUserView> {
    const user = await this.usersRepository.findByIdWithRole(idUsuario);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (dto.nombre !== undefined) {
      const nextNombre = dto.nombre.toLowerCase().trim();
      if (await this.usersRepository.nombreExists(nextNombre, idUsuario)) {
        throw new ConflictException('El nombre de usuario ya está registrado');
      }
      user.nombre = nextNombre;
    }

    if (dto.password !== undefined) {
      user.passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    }

    if (dto.idRol !== undefined) {
      const role = await this.rolesRepository.findById(dto.idRol);
      if (!role) {
        throw new NotFoundException('Rol no encontrado');
      }
      user.idRol = dto.idRol;
      user.role = role;
    }

    if (dto.estado !== undefined) {
      user.estado = dto.estado;
    }

    const saved = await this.usersRepository.save(user);
    if (!saved.role) {
      saved.role = user.role;
    }
    return this.toSafeUser(saved);
  }

  /**
   * Validación en cada request JWT: revoca acceso si la cuenta fue desactivada,
   * el rol cambió o el nombre de usuario ya no coincide con el token.
   */
  async assertStillAuthorizedForJwt(
    idUsuario: number,
    roleFromToken: AppRole,
    nombreFromToken: string,
  ): Promise<User> {
    const user = await this.usersRepository.findByIdWithRole(idUsuario);
    if (!user || !user.estado) {
      throw new UnauthorizedException('Token inválido o sesión revocada');
    }
    const currentRole = user.role.nombreRol as AppRole;
    if (currentRole !== roleFromToken) {
      throw new UnauthorizedException('Token inválido o sesión revocada');
    }
    if (user.nombre.toLowerCase() !== nombreFromToken.toLowerCase()) {
      throw new UnauthorizedException('Token inválido o sesión revocada');
    }
    return user;
  }
}
