import { AppRole } from '../app.roles';
import { AuthorizableUser } from 'nest-casl';

declare global {
  namespace Express {
    // Usuario que Passport/JWT adjunta a `request.user` para guards y CASL.
    interface User extends AuthorizableUser<AppRole, number> {
      nombre?: string;
    }
  }
}

export {};
