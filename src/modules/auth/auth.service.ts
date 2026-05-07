import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersRepository } from '../users/users.repository';
import { LoginDto } from './dto/login.dto';
import { AccessJwtPayload, RefreshJwtPayload } from './interfaces/jwt-payload.interface';

export type AuthTokensDto = {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: string;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly usersRepository: UsersRepository,
  ) {}

  async login(dto: LoginDto): Promise<AuthTokensDto> {
    const user = await this.usersRepository.findByNombreWithRole(dto.nombre);
    const genericError = new UnauthorizedException('Credenciales inválidas');

    if (!user || !user.estado) {
      throw genericError;
    }

    const match = await bcrypt.compare(dto.password, user.passwordHash);
    if (!match) {
      throw genericError;
    }

    return this.buildTokenPair(user.idUsuario, user.nombre, user.role.nombreRol);
  }

  async refreshFromToken(refreshToken: string): Promise<AuthTokensDto> {
    let payload: RefreshJwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<RefreshJwtPayload>(
        refreshToken,
        {
          secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
        },
      );
    } catch {
      throw new UnauthorizedException('Refresh token inválido o expirado');
    }

    if (payload.typ !== 'refresh') {
      throw new UnauthorizedException('Refresh token inválido o expirado');
    }

    const user = await this.usersRepository.findByIdWithRole(payload.sub);
    if (
      !user ||
      !user.estado ||
      user.role.nombreRol !== payload.role ||
      user.nombre.toLowerCase() !== payload.nombre.toLowerCase()
    ) {
      throw new UnauthorizedException('Refresh token inválido o expirado');
    }

    return this.buildTokenPair(user.idUsuario, user.nombre, user.role.nombreRol);
  }

  private async buildTokenPair(
    idUsuario: number,
    nombre: string,
    nombreRol: string,
  ): Promise<AuthTokensDto> {
    const accessTtl = parseInt(
      this.config.get<string>('JWT_ACCESS_TTL_SECONDS', '900'),
      10,
    );
    const refreshTtl = parseInt(
      this.config.get<string>('JWT_REFRESH_TTL_SECONDS', '604800'),
      10,
    );

    const accessPayload: AccessJwtPayload = {
      sub: idUsuario,
      nombre: nombre.toLowerCase(),
      role: nombreRol as AccessJwtPayload['role'],
      typ: 'access',
    };

    const refreshPayload: RefreshJwtPayload = {
      sub: idUsuario,
      nombre: nombre.toLowerCase(),
      role: nombreRol as RefreshJwtPayload['role'],
      typ: 'refresh',
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: accessTtl,
      }),
      this.jwtService.signAsync(refreshPayload, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: refreshTtl,
      }),
    ]);

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: String(accessTtl),
    };
  }
}
