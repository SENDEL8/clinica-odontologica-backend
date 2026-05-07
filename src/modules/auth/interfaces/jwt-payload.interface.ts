import { AppRole } from '../../../app.roles';

export type AccessJwtPayload = {
  sub: number;
  nombre: string;
  role: AppRole;
  typ: 'access';
};

export type RefreshJwtPayload = {
  sub: number;
  nombre: string;
  role: AppRole;
  typ: 'refresh';
};
