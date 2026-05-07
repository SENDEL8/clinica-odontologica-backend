import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../../users/users.service';
import { AccessJwtPayload } from '../interfaces/jwt-payload.interface';

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    config: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_ACCESS_SECRET'),
    });
  }

  /**
   * Revalida contra la base: cuenta activa y rol coherente (revocación inmediata al desactivar).
   */
  async validate(payload: AccessJwtPayload): Promise<Express.User> {
    if (payload.typ !== 'access') {
      throw new UnauthorizedException('Token inválido');
    }

    await this.usersService.assertStillAuthorizedForJwt(
      payload.sub,
      payload.role,
      payload.nombre,
    );

    return {
      id: payload.sub,
      nombre: payload.nombre,
      roles: [payload.role],
    };
  }
}
